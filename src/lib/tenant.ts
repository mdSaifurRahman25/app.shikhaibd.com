export interface TenantHostInfo {
  isTenant: boolean;
  tenantSlug?: string;
  tenantHost?: string;
}

const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || "shikhaibd.com"
).toLowerCase();

const PLATFORM_HOSTS = new Set([
  ROOT_DOMAIN,
  `www.${ROOT_DOMAIN}`,
  `app.${ROOT_DOMAIN}`,
  `api.${ROOT_DOMAIN}`,
  `webbackend.${ROOT_DOMAIN}`,
  "localhost",
  "127.0.0.1",
]);

/**
 * Detects whether the current browser hostname is a multi-tenant academy domain
 * (e.g. `jahangirkabir.shikhaibd.com` or `myacademy.com`) vs the central SaaS
 * workspace (`app.shikhaibd.com`).
 */
export function detectTenantHost(): TenantHostInfo {
  if (typeof window === "undefined") {
    return { isTenant: false };
  }

  const rawHost = window.location.hostname.toLowerCase();
  if (!rawHost || PLATFORM_HOSTS.has(rawHost)) {
    return { isTenant: false };
  }

  const rootSuffix = `.${ROOT_DOMAIN}`;
  if (rawHost.endsWith(rootSuffix)) {
    const slug = rawHost.slice(0, -rootSuffix.length);
    if (slug && !slug.includes(".")) {
      return { isTenant: true, tenantSlug: slug };
    }
  }

  if (rawHost.endsWith(".localhost")) {
    const slug = rawHost.slice(0, -".localhost".length);
    if (slug && !slug.includes(".")) {
      return { isTenant: true, tenantSlug: slug };
    }
  }

  return { isTenant: true, tenantHost: rawHost };
}
