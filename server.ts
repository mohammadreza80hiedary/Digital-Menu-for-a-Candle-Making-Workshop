import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  DEFAULT_STUDIO_SETTINGS,
  INITIAL_BAHAR_PRODUCTS,
} from './src/data/baharCatalog.ts';
import type { CandleProduct, StudioSettings } from './src/types/candle.ts';
import {
  sanitizeIranMobileNumber,
  sanitizeProductPayload,
  sanitizeSettingsPayload,
} from './src/utils/sanitize.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Persistent storage directory (mount a Liara Disk here via DATA_DIR env var)
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));

function resolveSafeDataPath(filename: string): string {
  const safeName = path.basename(filename);
  const resolved = path.resolve(DATA_DIR, safeName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

const CATALOG_FILE = resolveSafeDataPath('catalog.json');
const SETTINGS_FILE = resolveSafeDataPath('settings.json');
const AUTH_FILE = resolveSafeDataPath('admin-auth.json');

// Session signing key — read from process.env or generate ephemeral in-memory secret
const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const revokedTokens = new Map<string, number>();
const MAX_TRACKED_ENTRIES = 2000;

// Simple brute-force rate limiter for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;

function pruneSecurityMaps(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp < now) revokedTokens.delete(jti);
  }
  if (revokedTokens.size > MAX_TRACKED_ENTRIES) {
    const excess = revokedTokens.size - MAX_TRACKED_ENTRIES;
    let removed = 0;
    for (const key of revokedTokens.keys()) {
      revokedTokens.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
  for (const [ip, record] of loginAttempts.entries()) {
    if (record.resetAt < now) loginAttempts.delete(ip);
  }
  if (loginAttempts.size > MAX_TRACKED_ENTRIES) {
    loginAttempts.clear();
  }
}

interface StoredAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDataDir(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readCatalogFromDisk(): CandleProduct[] {
  try {
    if (!fs.existsSync(CATALOG_FILE)) return INITIAL_BAHAR_PRODUCTS;
    const raw = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
    if (!Array.isArray(raw) || raw.length === 0) return INITIAL_BAHAR_PRODUCTS;
    return raw as CandleProduct[];
  } catch {
    return INITIAL_BAHAR_PRODUCTS;
  }
}

function readSettingsFromDisk(): StudioSettings {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) return DEFAULT_STUDIO_SETTINGS;
    const raw = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
    return sanitizeSettingsPayload(raw, DEFAULT_STUDIO_SETTINGS);
  } catch {
    return DEFAULT_STUDIO_SETTINGS;
  }
}

function readClaimedAuth(): StoredAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
    if (typeof raw?.salt === 'string' && typeof raw?.hash === 'string') {
      return raw as StoredAuthRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordConstantTime(candidate: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(candidate).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyScryptPassword(candidate: string, record: StoredAuthRecord): boolean {
  const derivedHex = hashPasswordScrypt(candidate, record.salt);
  const a = Buffer.from(derivedHex, 'hex');
  const b = Buffer.from(record.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createSignedToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'bahar-admin',
      jti: crypto.randomBytes(12).toString('hex'),
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { exp?: number; jti?: string };
    if (!decoded.exp || decoded.exp < Date.now()) return false;
    if (decoded.jti && revokedTokens.has(decoded.jti)) return false;
    return true;
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySignedToken(token)) {
    res.status(401).json({
      error: 'دسترسی غیرمجاز؛ لطفاً ابتدا وارد پنل مدیریت شوید.',
    });
    return;
  }
  next();
}

function getAuthMode(): 'env' | 'claimed' | 'setup-required' {
  if (getEnvAdminPassword().length > 0) return 'env';
  if (readClaimedAuth() !== null) return 'claimed';
  return 'setup-required';
}

function checkRateLimit(ip: string): boolean {
  pruneSecurityMaps();
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_LOGIN_ATTEMPTS;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (iframe-compatible)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '6mb' }));

  // Serve local SVG favicon for legacy /favicon.ico requests (prevents 404 console noise)
  app.get('/favicon.ico', (_req, res) => {
    res.redirect(301, '/favicon.svg');
  });

  // Public health check for Liara
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'bahar-candle-studio' });
  });

  // Public catalog & settings
  app.get('/api/catalog', (_req, res) => {
    const products = readCatalogFromDisk();
    const settings = readSettingsFromDisk();
    res.json({ products, settings });
  });

  // Session inspection
  app.get('/api/auth/session', (req, res) => {
    const authSource = getAuthMode();
    const token = extractBearerToken(req);
    const authenticated = token ? verifySignedToken(token) : false;
    res.json({
      authenticated,
      configured: authSource !== 'setup-required',
      authSource,
    });
  });

  // One-time first-run admin password claim (locked automatically once claimed or when ADMIN_PASSWORD env is set)
  app.post('/api/auth/setup', (req, res) => {
    if (getAuthMode() !== 'setup-required') {
      res.status(409).json({
        error: 'رمز مدیریت قبلاً تنظیم شده است. لطفاً از بخش ورود استفاده کنید.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 72) {
      res.status(400).json({
        error: 'رمز عبور باید حداقل ۶ و حداکثر ۷۲ کاراکتر باشد.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasswordScrypt(password, salt);
    writeJsonAtomic(AUTH_FILE, {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    });

    const token = createSignedToken();
    res.status(201).json({ token, authSource: 'claimed' });
  });

  // Admin login
  app.post('/api/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً چند دقیقه دیگر دوباره امتحان کنید.',
      });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'setup-required') {
      res.status(412).json({
        error: 'هنوز رمز مدیریت تنظیم نشده است. لطفاً رمز اولیه را تعیین کنید.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'لطفاً رمز عبور را وارد کنید.' });
      return;
    }

    let valid = false;
    if (mode === 'env') {
      valid = verifyPasswordConstantTime(password, getEnvAdminPassword());
    } else {
      const record = readClaimedAuth();
      valid = record ? verifyScryptPassword(password, record) : false;
    }

    if (!valid) {
      res.status(401).json({ error: 'رمز عبور نادرست است.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const token = createSignedToken();
    res.json({ token, authSource: mode });
  });

  // Admin logout (verifies signature first before revoking token to prevent memory exhaustion)
  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token && verifySignedToken(token)) {
      pruneSecurityMaps();
      try {
        const [payload] = token.split('.');
        const decoded = JSON.parse(
          Buffer.from(payload, 'base64url').toString('utf8')
        ) as { jti?: string; exp?: number };
        if (decoded.jti) {
          revokedTokens.set(decoded.jti, decoded.exp || Date.now() + SESSION_TTL_MS);
        }
      } catch {
        // Ignore malformed token payload
      }
    }
    res.json({ ok: true });
  });

  // Protected: Add Product
  app.post('/api/products', requireAdmin, (req, res) => {
    const sanitized = sanitizeProductPayload(req.body || {});
    if (!sanitized) {
      res.status(400).json({ error: 'اطلاعات محصول نامعتبر است (نام و قیمت الزامی است).' });
      return;
    }
    const products = readCatalogFromDisk();
    const updated = [sanitized, ...products];
    writeJsonAtomic(CATALOG_FILE, updated);
    res.status(201).json({ product: sanitized, products: updated });
  });

  // Protected: Update Product
  app.put('/api/products/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id || '');
    const products = readCatalogFromDisk();
    const index = products.findIndex((p) => p.id === targetId);
    if (index === -1) {
      res.status(404).json({ error: 'محصول مورد نظر یافت نشد.' });
      return;
    }

    const sanitized = sanitizeProductPayload(
      { ...products[index], ...(req.body || {}), id: targetId },
      targetId
    );
    if (!sanitized) {
      res.status(400).json({ error: 'مقادیر ویرایش‌شده نامعتبر است.' });
      return;
    }

    const nextProducts = [...products];
    nextProducts[index] = sanitized;
    writeJsonAtomic(CATALOG_FILE, nextProducts);
    res.json({ product: sanitized, products: nextProducts });
  });

  // Protected: Delete Product
  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const targetId = String(req.params.id || '');
    const products = readCatalogFromDisk();
    const nextProducts = products.filter((p) => p.id !== targetId);
    if (nextProducts.length === products.length) {
      res.status(404).json({ error: 'محصول یافت نشد.' });
      return;
    }
    writeJsonAtomic(CATALOG_FILE, nextProducts);
    res.json({ products: nextProducts });
  });

  // Protected: Update Settings
  app.put('/api/settings', requireAdmin, (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (
      body.eitaaPhone !== undefined &&
      !sanitizeIranMobileNumber(body.eitaaPhone)
    ) {
      res.status(400).json({
        error:
          'شماره ایتا نامعتبر است. لطفاً شماره موبایل ۱۱ رقمی معتبر وارد کنید (مثلاً 09163168526).',
      });
      return;
    }

    const current = readSettingsFromDisk();
    const next = sanitizeSettingsPayload(body, current);
    writeJsonAtomic(SETTINGS_FILE, next);
    res.json({ settings: next });
  });

  // Protected: Reset Catalog to Bahar Defaults
  app.post('/api/catalog/reset', requireAdmin, (_req, res) => {
    writeJsonAtomic(CATALOG_FILE, INITIAL_BAHAR_PRODUCTS);
    res.json({ products: INITIAL_BAHAR_PRODUCTS });
  });

  // Protected: Import JSON Backup
  app.post('/api/backup/import', requireAdmin, (req, res) => {
    const rawProducts = Array.isArray(req.body?.products)
      ? req.body.products
      : Array.isArray(req.body)
        ? req.body
        : null;

    if (!rawProducts || rawProducts.length === 0) {
      res.status(400).json({ error: 'فایل پشتیبان هیچ محصول معتبری ندارد.' });
      return;
    }

    const sanitizedProducts: CandleProduct[] = [];
    for (const item of rawProducts.slice(0, 200)) {
      const clean = sanitizeProductPayload(item);
      if (clean) sanitizedProducts.push(clean);
    }

    if (sanitizedProducts.length === 0) {
      res.status(400).json({ error: 'محصولات فایل پشتیبان معتبر نبودند.' });
      return;
    }

    writeJsonAtomic(CATALOG_FILE, sanitizedProducts);

    let nextSettings = readSettingsFromDisk();
    if (req.body?.settings && typeof req.body.settings === 'object') {
      nextSettings = sanitizeSettingsPayload(req.body.settings, nextSettings);
      writeJsonAtomic(SETTINGS_FILE, nextSettings);
    }

    res.json({ products: sanitizedProducts, settings: nextSettings });
  });

  // Explicit JSON 404 for unknown API paths (so they never fall through to index.html)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'مسیر API درخواستی یافت نشد.' });
  });

  // Frontend serving (Vite middleware in dev, dist static + SPA fallback for /admin in production)
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '30d',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bahar Candle Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
