const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const LOCAL_IMAGE_REGEX =
  /^\/images\/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png)$/i;

const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

/**
 * Safely sanitizes an internal post-auth redirect target.
 * Rejects protocol-relative URLs (`//evil.com`), backslash tricks (`/\evil.com`),
 * absolute schemes (`https://`, `javascript:`), and CR/LF control characters.
 */
export function sanitizeInternalRedirect(
  raw: FormDataEntryValue | string | null | undefined,
  fallback = "/account"
): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\t\0]/.test(trimmed)
  ) {
    return fallback;
  }

  // Ensure parsing against a dummy origin stays on the exact same origin
  try {
    const parsed = new URL(trimmed, "https://bhf.local");
    if (parsed.origin !== "https://bhf.local") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Validates that a product image URL is either a safe local `/images/*` asset
 * or an HTTPS URL hosted inside this project's own Supabase `product-images` bucket.
 */
export function sanitizeProductImageUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 2048) return null;
  if (trimmed.includes("..") || /[\r\n\0]/.test(trimmed)) return null;

  if (LOCAL_IMAGE_REGEX.test(trimmed)) {
    return trimmed;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return null;

  try {
    const allowedOrigin = new URL(supabaseUrl).origin;
    const parsed = new URL(trimmed);

    if (
      parsed.protocol === "https:" &&
      parsed.origin === allowedOrigin &&
      parsed.pathname.startsWith("/storage/v1/object/public/product-images/") &&
      !parsed.pathname.includes("..")
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export type SanitizedShippingAddress = {
  recipient_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  region: string | null;
  postal_code: string | null;
  country_code: string;
};

/**
 * Strictly whitelists and validates shipping/billing address JSON fields
 * before storing them into `orders.shipping_address` / `orders.billing_address`.
 */
export function sanitizeCheckoutAddress(
  value: unknown
): SanitizedShippingAddress | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const obj = value as Record<string, unknown>;

  const readStr = (key: string, maxLen: number): string => {
    const v = obj[key];
    if (typeof v !== "string") return "";
    return v.trim().slice(0, maxLen);
  };

  const recipientName = readStr("recipient_name", 150);
  const phone = readStr("phone", 40);
  const addressLine1 = readStr("address_line_1", 200);
  const addressLine2 = readStr("address_line_2", 200);
  const city = readStr("city", 100);
  const region = readStr("region", 100);
  const postalCode = readStr("postal_code", 30);
  const countryCode = (readStr("country_code", 2) || "KE").toUpperCase();

  if (
    recipientName.length < 2 ||
    phone.length < 5 ||
    addressLine1.length < 3 ||
    city.length < 2 ||
    !COUNTRY_CODE_REGEX.test(countryCode)
  ) {
    return null;
  }

  return {
    recipient_name: recipientName,
    phone,
    address_line_1: addressLine1,
    address_line_2: addressLine2 || null,
    city,
    region: region || null,
    postal_code: postalCode || null,
    country_code: countryCode,
  };
}
