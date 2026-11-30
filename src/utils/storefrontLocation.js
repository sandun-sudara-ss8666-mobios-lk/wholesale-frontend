/**
 * Root domain used to strip the subdomain and resolve the shop slug.
 * Configured via NEXT_PUBLIC_ROOT_DOMAIN environment variable.
 * Fallback ensures the function works even if the env var is missing.
 */
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'shopbuddy.lk';

/**
 * Extracts shop slug from the hostname using subdomain-based routing.
 *
 * Examples:
 *   sasa.dev.shop.bizbuddy.lk  → 'sasa'
 *   dev.shop.bizbuddy.lk       → null  (no subdomain — root domain)
 *
 * Local development fallback:
 *   If hostname is 'localhost' or '127.0.0.1', the slug is read from the
 *   ?shop=<slug> query parameter so developers can test without custom DNS.
 *   e.g. http://localhost:3000/?shop=sasa
 *
 * @param {string} [hostname] - Hostname to parse. Defaults to window.location.hostname.
 * @returns {string|null} - Shop slug, or null if none is present.
 */
export const extractShopSlugFromSubdomain = (hostname) => {
  const rawHost = hostname || (typeof window !== 'undefined' ? window.location.hostname : '');
  // Strip port if present (e.g. from request.headers.get('host'))
  const host = rawHost.split(':')[0].toLowerCase();

  // Local dev fallback: read ?shop= query param on plain localhost
  if (host === 'localhost' || host === '127.0.0.1') {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('shop');
      try {
        if (slug) window.sessionStorage.setItem('storefrontShopSlug', slug);
        return slug || window.sessionStorage.getItem('storefrontShopSlug');
      } catch {
        return slug || null;
      }
    }
    return null;
  }

  // Local dev with subdomain: e.g. sasa.localhost
  if (host.endsWith('.localhost')) {
    const subdomain = host.slice(0, host.length - '.localhost'.length);
    return subdomain.length > 0 ? subdomain : null;
  }

  // Strip the root domain suffix (e.g. ".dev.shop.bizbuddy.lk")
  const suffix = '.' + ROOT_DOMAIN.toLowerCase();
  if (host.endsWith(suffix)) {
    const subdomain = host.slice(0, host.length - suffix.length);
    // Return only if a non-empty subdomain exists (guard against bare ROOT_DOMAIN with leading dot)
    return subdomain.length > 0 ? subdomain : null;
  }

  // Hostname IS exactly the root domain — no shop subdomain present
  if (host === ROOT_DOMAIN.toLowerCase()) {
    return null;
  }

  return null;
};

// Production storefronts have separate origins. Local shops share one origin.
export function shopStorageKey(key) {
  if (typeof window === 'undefined') return key;
  const { hostname } = window.location;
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') return key;
  const slug = extractShopSlugFromSubdomain(hostname);
  return slug ? `${key}:shop:${encodeURIComponent(slug)}` : key;
}
