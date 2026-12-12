# Bahār Candle (بهار کندل)

A modern, fast, secure, and fully Persian (**RTL**) digital catalog and handcrafted candle storefront featuring an **Olive Green** palette and traditional Iranian **Boteh Jegheh & Girih** patterns, built for **[bahar-candle.ir](https://www.bahar-candle.ir)** and ready for deployment on **Liara**.

## Key Features

- **Fast Loading with Zero External Font/Favicon CDNs:**
  - Self-hosted **Vazirmatn Variable** and **Amiri** Persian/Latin font subsets bundled directly via Vite (no Google Fonts requests).
  - Local custom SVG favicon (`public/favicon.svg`) with automatic `/favicon.ico` handling.
  - Code-split admin workspace (`React.lazy`), priority LCP hero image loading, lazy-loaded product/gallery thumbnails, memoized components, and normalized Persian/Arabic search indexing.
- **Direct Order Submission via Eitaa:**
  - Customers can customize color, scent, quantity, and gift notes, then send formatted orders directly via **Eitaa**.
  - The destination Eitaa phone number is configurable directly from the Admin Panel (`0916******26` by default).
  - Clicking **Send Order in Eitaa** opens Eitaa with the prepared order message, copies the summary to clipboard as a backup, and automatically clears and closes the cart. Clicking **Copy Order Text** copies only without modifying the cart.
- **Dedicated Admin Panel (`/admin` and `#/admin`):**
  - No public admin links or buttons appear in the customer storefront header or footer.
  - Accessible exclusively via `/admin` (or `#/admin`), with SPA fallback routing configured in `server.ts` for zero 404 errors on Liara.
  - Full inventory CRUD, inline price/availability updates, multi-angle image uploads, store settings, and JSON backup Export/Import.
- **Security by Design:**
  - No hardcoded passwords or secrets in client-side code. Admin authentication runs server-side (`server.ts`) using the `ADMIN_PASSWORD` environment variable or a one-time `scrypt`-hashed initial password setup flow.
  - Signed `HMAC-SHA256` session tokens are kept strictly in browser memory (never persisted in `localStorage` or `sessionStorage`).
  - Client- and server-side input sanitization and URL/phone validation (`src/utils/sanitize.ts`).

## Admin Panel Access

- Primary route (Node / Liara): `https://your-domain.ir/admin`
- Hash fallback route (static hosting): `https://your-domain.ir/#/admin`

After signing in, open the **Settings & JSON Backup** tab to update brand details or change the destination Eitaa phone number immediately.

## Liara Deployment

`liara.json` is preconfigured for **Node.js 22** on port `3000` with a persistent disk:

1. Create a **Node** app on Liara and attach a persistent disk named `studio-data` mounted at `/data`.
2. Add the following environment variables in the Liara dashboard:
   ```env
   ADMIN_PASSWORD=your-strong-secret-password
   DATA_DIR=/usr/src/app/data
   ```
3. Deploy via GitHub integration or the Liara CLI:
   ```bash
   liara deploy
   ```

## Local Development

```bash
# Install dependencies
npm install

# Optional: copy example env file (if unset, /admin shows first-run password setup)
cp .env.example .env

# Run dev server (Express + Vite on port 3000)
npm run dev

# Build and start production server
npm run build
npm start
```
