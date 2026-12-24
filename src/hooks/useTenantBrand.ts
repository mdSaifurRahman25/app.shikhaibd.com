"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { detectTenantHost, type TenantHostInfo } from "@/lib/tenant";

export interface TenantBrandData {
  academyName: string;
  academySlug?: string;
  logoUrl?: string;
  tagline?: string;
  bio?: string;
  address?: string;
  whatsapp?: string;
}

interface AcademyApiPayload {
  academy?: {
    name?: string;
    academyName?: string;
    academySlug?: string;
    academyBrand?: {
      logoUrl?: string;
      tagline?: string;
      bio?: string;
      address?: string;
      whatsapp?: string;
    };
  };
}

let cachedHostKey: string | null = null;
let cachedBrand: TenantBrandData | null = null;
let inflightPromise: Promise<TenantBrandData | null> | null = null;

const formatSlugFallback = (slug?: string): string =>
  slug
    ? slug
        .split("-")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "Academy Portal";

async function fetchTenantBrandOnce(
  info: TenantHostInfo
): Promise<TenantBrandData | null> {
  if (!info.isTenant) return null;

  const hostKey = info.tenantSlug || info.tenantHost || "";
  if (cachedHostKey === hostKey && cachedBrand) {
    return cachedBrand;
  }
  if (cachedHostKey === hostKey && inflightPromise) {
    return inflightPromise;
  }

  const endpoint = info.tenantSlug
    ? `/courses/academy/${encodeURIComponent(info.tenantSlug)}`
    : info.tenantHost
      ? `/tenants/resolve?host=${encodeURIComponent(info.tenantHost)}`
      : null;

  if (!endpoint) return null;

  cachedHostKey = hostKey;
  inflightPromise = api
    .get<AcademyApiPayload>(endpoint)
    .then((res) => {
      const academy = res.data?.academy;
      if (!academy) return null;
      const brand: TenantBrandData = {
        academyName:
          academy.academyName?.trim() ||
          academy.name?.trim() ||
          formatSlugFallback(info.tenantSlug),
        academySlug: academy.academySlug || info.tenantSlug,
        logoUrl: academy.academyBrand?.logoUrl || undefined,
        tagline: academy.academyBrand?.tagline || undefined,
        bio: academy.academyBrand?.bio || undefined,
        address: academy.academyBrand?.address || undefined,
        whatsapp: academy.academyBrand?.whatsapp || undefined,
      };
      cachedBrand = brand;
      return brand;
    })
    .catch(() => null)
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

/**
 * Resolves the active multi-tenant academy's white-label branding (name, logo, tagline)
 * with in-memory deduplication and automatically updates the browser tab title.
 */
export function useTenantBrand() {
  const [tenant, setTenant] = useState<TenantHostInfo>({ isTenant: false });
  const [brand, setBrand] = useState<TenantBrandData | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const info = detectTenantHost();
    setTenant(info);
    setReady(true);

    if (!info.isTenant) return;

    const fallbackName = formatSlugFallback(info.tenantSlug);
    document.title = `${fallbackName} — Online Learning Portal`;

    void fetchTenantBrandOnce(info).then((resolved) => {
      if (!active || !resolved) return;
      setBrand(resolved);
      document.title = `${resolved.academyName} — Online Learning Portal`;
    });

    return () => {
      active = false;
    };
  }, []);

  const displayName =
    brand?.academyName || formatSlugFallback(tenant.tenantSlug);

  return {
    ready,
    isTenant: tenant.isTenant,
    tenant,
    brand,
    displayName,
  };
}
