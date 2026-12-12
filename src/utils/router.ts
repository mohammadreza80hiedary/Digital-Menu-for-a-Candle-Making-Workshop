export type AppRoute = 'storefront' | 'admin';

/**
 * Resolves the active route from both pathname (/admin, /admin/)
 * and hash (#/admin, #admin) so direct navigation works cleanly
 * across Express/Liara Node deployments and static hosts without 404s.
 */
export function resolveCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return 'storefront';

  const normalizedPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const normalizedHash = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();

  if (normalizedPath === '/admin' || normalizedHash === 'admin') {
    return 'admin';
  }

  return 'storefront';
}

/**
 * Performs SPA navigation without a full page reload so in-memory state
 * (such as the admin session token) and scroll behavior remain seamless.
 */
export function navigateToRoute(route: AppRoute): void {
  if (typeof window === 'undefined') return;

  const targetUrl = route === 'admin' ? '/admin' : '/';
  const currentFull = `${window.location.pathname}${window.location.hash}`;

  if (currentFull !== targetUrl) {
    window.history.pushState({ route }, '', targetUrl);
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}
