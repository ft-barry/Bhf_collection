import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { enforceRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import {
  isValidUuid,
  sanitizeCheckoutAddress,
  type SanitizedShippingAddress,
} from "@/lib/security/validation";
import { sendOrderConfirmationEmails } from "@/lib/email/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64_000;
const ALLOWED_CURRENCIES = ["KES", "USD", "CAD", "GBP", "EUR"] as const;
const ALLOWED_CHANNELS = ["retail", "wholesale"] as const;

type CheckoutItem = {
  product_id: string;
  variant_id: string | null;
  quantity: number;
};

type ParsedCheckoutBody = {
  idempotency_key: string;
  currency_code: (typeof ALLOWED_CURRENCIES)[number];
  sales_channel: (typeof ALLOWED_CHANNELS)[number];
  items: CheckoutItem[];
  shipping_address: SanitizedShippingAddress;
  billing_address: SanitizedShippingAddress | null;
  customer_phone: string | null;
  customer_notes: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCheckoutBody(value: unknown): ParsedCheckoutBody | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.idempotency_key !== "string" ||
    value.idempotency_key.length < 8 ||
    value.idempotency_key.length > 128
  ) {
    return null;
  }

  if (
    typeof value.currency_code !== "string" ||
    !ALLOWED_CURRENCIES.includes(
      value.currency_code as ParsedCheckoutBody["currency_code"]
    )
  ) {
    return null;
  }

  if (
    typeof value.sales_channel !== "string" ||
    !ALLOWED_CHANNELS.includes(
      value.sales_channel as ParsedCheckoutBody["sales_channel"]
    )
  ) {
    return null;
  }

  if (
    !Array.isArray(value.items) ||
    value.items.length < 1 ||
    value.items.length > 50
  ) {
    return null;
  }

  const sanitizedItems: CheckoutItem[] = [];
  for (const item of value.items) {
    if (!isRecord(item) || !isValidUuid(item.product_id)) return null;

    if (
      item.variant_id !== undefined &&
      item.variant_id !== null &&
      !isValidUuid(item.variant_id)
    ) {
      return null;
    }

    if (
      !Number.isSafeInteger(item.quantity) ||
      Number(item.quantity) < 1 ||
      Number(item.quantity) > 10000
    ) {
      return null;
    }

    sanitizedItems.push({
      product_id: item.product_id,
      variant_id: (item.variant_id as string | null | undefined) ?? null,
      quantity: Number(item.quantity),
    });
  }

  const shippingAddress = sanitizeCheckoutAddress(value.shipping_address);
  if (!shippingAddress) return null;

  let billingAddress: SanitizedShippingAddress | null = null;
  if (value.billing_address !== undefined && value.billing_address !== null) {
    billingAddress = sanitizeCheckoutAddress(value.billing_address);
    if (!billingAddress) return null;
  }

  if (
    value.customer_phone !== undefined &&
    value.customer_phone !== null &&
    (typeof value.customer_phone !== "string" ||
      value.customer_phone.trim().length > 40)
  ) {
    return null;
  }

  if (
    value.customer_notes !== undefined &&
    value.customer_notes !== null &&
    (typeof value.customer_notes !== "string" ||
      value.customer_notes.trim().length > 2000)
  ) {
    return null;
  }

  const customerPhone =
    typeof value.customer_phone === "string"
      ? value.customer_phone.trim() || null
      : null;
  const customerNotes =
    typeof value.customer_notes === "string"
      ? value.customer_notes.trim() || null
      : null;

  return {
    idempotency_key: value.idempotency_key,
    currency_code: value.currency_code as ParsedCheckoutBody["currency_code"],
    sales_channel: value.sales_channel as ParsedCheckoutBody["sales_channel"],
    items: sanitizedItems,
    shipping_address: shippingAddress,
    billing_address: billingAddress,
    customer_phone: customerPhone,
    customer_notes: customerNotes,
  };
}

function isSameOriginRequest(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    // Allow non-browser / same-origin requests without Origin unless Sec-Fetch-Site is cross-site
    return true;
  }

  const host = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!host) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // 0. CSRF / Cross-Origin guard (verify Origin matches Host)
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { error: "Forbidden cross-origin request." },
        { status: 403 }
      );
    }

    const clientIp = extractClientIp(request.headers);

    // 1. Per-IP rate limit (blocks automated flood before reading body/DB)
    const ipLimit = await enforceRateLimit({
      bucket: "checkout:ip",
      identifier: clientIp,
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });

    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a moment and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    // 2. Enforce strict body byte cap even when Content-Length is omitted
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Checkout request is too large." },
        { status: 413 }
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Checkout request is too large." },
        { status: 413 }
      );
    }

    // 3. Authenticate user server-side
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in before checking out." },
        { status: 401 }
      );
    }

    // 4. Per-user rate limit (prevents inventory starvation across rotating IPs)
    const userLimit = await enforceRateLimit({
      bucket: "checkout:user",
      identifier: user.id,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });

    if (!userLimit.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please wait a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(userLimit.retryAfterSeconds) },
        }
      );
    }

    // 5. Parse & strictly whitelist payload
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const body = parseCheckoutBody(parsedJson);
    if (!body) {
      return NextResponse.json(
        { error: "Please check your checkout information." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("create_checkout_order", {
      p_idempotency_key: body.idempotency_key,
      p_currency_code: body.currency_code,
      p_sales_channel: body.sales_channel,
      p_items: body.items,
      p_shipping_address: body.shipping_address,
      p_billing_address: body.billing_address,
      p_customer_phone: body.customer_phone,
      p_customer_notes: body.customer_notes,
    });

    if (error) {
      console.error("Checkout RPC failed:", error.message);

      return NextResponse.json(
        {
          error:
            "We couldn't create your order. Please review your details and try again.",
        },
        { status: 400 }
      );
    }

    if (!isRecord(data) || data.success !== true) {
      console.error("Unexpected checkout RPC response.");

      return NextResponse.json(
        { error: "We couldn't confirm your order." },
        { status: 500 }
      );
    }

    if (
      data.duplicate !== true &&
      typeof data.order_id === "string" &&
      typeof data.order_number === "string"
    ) {
      const totalItemCount = body.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      await sendOrderConfirmationEmails({
        orderId: data.order_id,
        orderNumber: data.order_number,
        customerEmail: user.email ?? null,
        recipientName: body.shipping_address.recipient_name,
        phone: body.customer_phone ?? body.shipping_address.phone,
        addressLine1: body.shipping_address.address_line_1,
        addressLine2: body.shipping_address.address_line_2,
        city: body.shipping_address.city,
        region: body.shipping_address.region,
        notes: body.customer_notes,
        totalAmount: Number(data.total_amount ?? data.subtotal ?? 0),
        currencyCode:
          typeof data.currency_code === "string"
            ? data.currency_code
            : body.currency_code,
        itemCount: totalItemCount,
      });
    }

    return NextResponse.json(
      {
        success: true,
        duplicate: data.duplicate === true,
        order_id: data.order_id,
        order_number: data.order_number,
        status: data.status,
        currency_code: data.currency_code,
        subtotal: data.subtotal,
        total_amount: data.total_amount,
      },
      { status: data.duplicate === true ? 200 : 201 }
    );
  } catch (error) {
    console.error("Checkout route error:", error);

    return NextResponse.json(
      { error: "An unexpected checkout error occurred." },
      { status: 500 }
    );
  }
}
