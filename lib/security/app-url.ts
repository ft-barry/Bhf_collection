const DEFAULT_PRODUCTION_ORIGIN = "https://bhf-collection.vercel.app";

/**
 * Normalizes an app URL or hostname into a clean origin without trailing slashes.
 * Handles bare hostnames (e.g. "bhf-collection.vercel.app") by prepending https://
 * (or http:// for localhost/loopback).
 */
export function normalizeAppOrigin(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;

  const hasScheme = /^https?:\/\//i.test(trimmed);
  const isLocal =
    /^localhost(?::\d+)?(?:\/|$)/i.test(trimmed) ||
    /^127\.0\.0\.1(?::\d+)?(?:\/|$)/.test(trimmed) ||
    /^192\.168\.\d+\.\d+(?::\d+)?(?:\/|$)/.test(trimmed) ||
    /^10\.\d+\.\d+\.\d+(?::\d+)?(?:\/|$)/.test(trimmed);

  const candidate = hasScheme
    ? trimmed
    : `${isLocal ? "http" : "https"}://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function resolveOriginFromHeaders(
  headerStore: Pick<Headers, "get">,
  fallbackOrigin?: string
): string {
  const configured =
    normalizeAppOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeAppOrigin(process.env.NEXT_PUBLIC_APP_URL);

  if (configured) {
    return configured;
  }

  const host = (
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim();

  if (host) {
    const protoHeader = headerStore
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      ?.toLowerCase();

    const isLocal =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("192.168.") ||
      host.startsWith("10.");

    const proto =
      protoHeader === "https" || protoHeader === "http"
        ? protoHeader
        : isLocal
          ? "http"
          : "https";

    const fromHeader = normalizeAppOrigin(`${proto}://${host}`);
    if (fromHeader) {
      return fromHeader;
    }
  }

  const vercelOrigin =
    normalizeAppOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    normalizeAppOrigin(process.env.VERCEL_URL);

  if (vercelOrigin) {
    return vercelOrigin;
  }

  const safeFallback = normalizeAppOrigin(fallbackOrigin);
  if (safeFallback) {
    return safeFallback;
  }

  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1"
    ? DEFAULT_PRODUCTION_ORIGIN
    : "http://localhost:3000";
}
