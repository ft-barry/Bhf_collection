import { Resend } from "resend";
import { SITE_CONTACT } from "@/lib/site-config";
import { formatKes } from "@/lib/product-image";

const DEFAULT_FROM_EMAIL = "BHF Collection <onboarding@resend.dev>";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
}

function getFromEmail(): string {
  const configured = process.env.RESEND_FROM_EMAIL?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_FROM_EMAIL;
}

function getAdminEmail(): string {
  const configured = process.env.RESEND_ADMIN_EMAIL?.trim();
  return configured && configured.length > 0 ? configured : SITE_CONTACT.email;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderBrandedShell(title: string, eyebrow: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f2ebda;color:#382418;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2ebda;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#faf6ee;border:1px solid #dfd5c2;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#382418;padding:24px 28px;color:#f2ebda;">
                <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#d6c7b2;">
                  ${escapeHtml(eyebrow)}
                </p>
                <h1 style="margin:8px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:500;line-height:1.2;color:#f2ebda;">
                  ${escapeHtml(title)}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;font-size:14px;line-height:1.65;color:#382418;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;border-top:1px solid #e5dcc9;background-color:#f5efe1;font-size:12px;color:#6f584a;">
                <p style="margin:0;">
                  ${escapeHtml(SITE_CONTACT.businessName)} · Nairobi &amp; Nationwide ${escapeHtml(SITE_CONTACT.country)} · All prices in KES
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function safeSendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  idempotencyKey?: string;
}): Promise<string | null> {
  const resend = getResendClient();
  if (!resend) {
    return null;
  }

  try {
    const { data, error } = await resend.emails.send(
      {
        from: getFromEmail(),
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      },
      params.idempotencyKey
        ? { idempotencyKey: params.idempotencyKey }
        : undefined
    );

    if (error) {
      console.error("Resend email error:", error.message);
      return null;
    }

    return data?.id ?? null;
  } catch (err) {
    console.error("Resend unexpected error:", err);
    return null;
  }
}

export type OrderNotificationPayload = {
  orderId: string;
  orderNumber: string;
  customerEmail: string | null;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  region: string | null;
  notes: string | null;
  totalAmount: number;
  currencyCode: string;
  itemCount: number;
};

export async function sendOrderConfirmationEmails(
  payload: OrderNotificationPayload
): Promise<void> {
  const formattedTotal =
    payload.currencyCode === "KES"
      ? formatKes(payload.totalAmount)
      : `${payload.currencyCode} ${payload.totalAmount.toFixed(2)}`;

  const addressSummary = [
    payload.addressLine1,
    payload.addressLine2,
    payload.city,
    payload.region,
    "Kenya",
  ]
    .filter(Boolean)
    .join(", ");

  const tasks: Promise<string | null>[] = [];

  // 1. Customer confirmation email
  if (payload.customerEmail) {
    const customerHtml = renderBrandedShell(
      `Order Reserved · ${payload.orderNumber}`,
      "BHF COLLECTION · ORDER CONFIRMATION",
      `
        <p style="margin:0 0 14px 0;">Hello ${escapeHtml(payload.recipientName)},</p>
        <p style="margin:0 0 18px 0;color:#6f584a;">
          Thank you for shopping with ${escapeHtml(SITE_CONTACT.businessName)}. Your items have been reserved from live inventory under order
          <strong style="color:#382418;">${escapeHtml(payload.orderNumber)}</strong>.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2ebda;border-radius:12px;padding:16px 18px;margin-bottom:18px;">
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6f584a;">Order Number</td>
            <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:#382418;">${escapeHtml(payload.orderNumber)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6f584a;">Items</td>
            <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:#382418;">${payload.itemCount}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6f584a;">Total</td>
            <td align="right" style="padding:4px 0;font-size:14px;font-weight:700;color:#382418;">${escapeHtml(formattedTotal)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6f584a;">Delivery</td>
            <td align="right" style="padding:4px 0;font-size:13px;color:#382418;">${escapeHtml(addressSummary)}</td>
          </tr>
        </table>
        <p style="margin:0 0 14px 0;color:#6f584a;">
          Our Nairobi team will confirm M-Pesa or card payment and dispatch details via <strong style="color:#382418;">${escapeHtml(payload.phone)}</strong>.
        </p>
        <p style="margin:0;font-size:13px;color:#6f584a;">
          Questions? Reply to this email or WhatsApp us on ${escapeHtml(SITE_CONTACT.phone)}.
        </p>
      `
    );

    const customerText = [
      `Hello ${payload.recipientName},`,
      "",
      `Thank you for shopping with ${SITE_CONTACT.businessName}.`,
      `Order Number: ${payload.orderNumber}`,
      `Items: ${payload.itemCount}`,
      `Total: ${formattedTotal}`,
      `Delivery: ${addressSummary}`,
      "",
      `Our Nairobi team will confirm payment and dispatch details via ${payload.phone}.`,
      `Support: ${SITE_CONTACT.email} | WhatsApp ${SITE_CONTACT.phone}`,
    ].join("\n");

    tasks.push(
      safeSendEmail({
        to: payload.customerEmail,
        subject: `Order Confirmed: ${payload.orderNumber} (${formattedTotal})`,
        html: customerHtml,
        text: customerText,
        replyTo: SITE_CONTACT.email,
        idempotencyKey: `order-customer/${payload.orderId}`,
      })
    );
  }

  // 2. Admin / owner alert
  const adminHtml = renderBrandedShell(
    `New Order · ${payload.orderNumber}`,
    "BHF COLLECTION · ADMIN ALERT",
    `
      <p style="margin:0 0 16px 0;">A new order has been reserved on the BHF storefront.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2ebda;border-radius:12px;padding:16px 18px;margin-bottom:16px;">
        <tr><td style="padding:4px 0;color:#6f584a;">Order</td><td align="right" style="padding:4px 0;font-weight:600;">${escapeHtml(payload.orderNumber)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Total</td><td align="right" style="padding:4px 0;font-weight:700;">${escapeHtml(formattedTotal)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Items</td><td align="right" style="padding:4px 0;">${payload.itemCount}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Recipient</td><td align="right" style="padding:4px 0;">${escapeHtml(payload.recipientName)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Phone</td><td align="right" style="padding:4px 0;">${escapeHtml(payload.phone)}</td></tr>
        ${payload.customerEmail ? `<tr><td style="padding:4px 0;color:#6f584a;">Email</td><td align="right" style="padding:4px 0;">${escapeHtml(payload.customerEmail)}</td></tr>` : ""}
        <tr><td style="padding:4px 0;color:#6f584a;">Address</td><td align="right" style="padding:4px 0;">${escapeHtml(addressSummary)}</td></tr>
      </table>
      ${
        payload.notes
          ? `<p style="margin:0;padding:12px 14px;background-color:#e8dfcc;border-radius:10px;font-size:13px;"><strong>Notes:</strong> ${escapeHtml(payload.notes)}</p>`
          : ""
      }
    `
  );

  const adminText = [
    `New BHF Order: ${payload.orderNumber}`,
    `Total: ${formattedTotal} (${payload.itemCount} items)`,
    `Recipient: ${payload.recipientName}`,
    `Phone: ${payload.phone}`,
    payload.customerEmail ? `Email: ${payload.customerEmail}` : "",
    `Address: ${addressSummary}`,
    payload.notes ? `Notes: ${payload.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  tasks.push(
    safeSendEmail({
      to: getAdminEmail(),
      subject: `New BHF Order ${payload.orderNumber} · ${formattedTotal}`,
      html: adminHtml,
      text: adminText,
      replyTo: payload.customerEmail ?? undefined,
      idempotencyKey: `order-admin/${payload.orderId}`,
    })
  );

  await Promise.allSettled(tasks);
}

export async function sendContactEnquiryNotification(params: {
  name: string;
  email: string;
  subject: string | null;
  orderReference: string | null;
  message: string;
}): Promise<void> {
  const subjectLine = params.subject
    ? `Contact Enquiry: ${params.subject}`
    : `New Contact Enquiry from ${params.name}`;

  const html = renderBrandedShell(
    subjectLine,
    "BHF COLLECTION · CONTACT ENQUIRY",
    `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2ebda;border-radius:12px;padding:14px 18px;margin-bottom:16px;">
        <tr><td style="padding:3px 0;color:#6f584a;">From</td><td align="right" style="padding:3px 0;font-weight:600;">${escapeHtml(params.name)}</td></tr>
        <tr><td style="padding:3px 0;color:#6f584a;">Email</td><td align="right" style="padding:3px 0;">${escapeHtml(params.email)}</td></tr>
        ${params.orderReference ? `<tr><td style="padding:3px 0;color:#6f584a;">Order Ref</td><td align="right" style="padding:3px 0;font-weight:600;">${escapeHtml(params.orderReference)}</td></tr>` : ""}
      </table>
      <p style="margin:0;white-space:pre-line;color:#382418;">${escapeHtml(params.message)}</p>
    `
  );

  const text = [
    `New Contact Enquiry`,
    `From: ${params.name} <${params.email}>`,
    params.subject ? `Subject: ${params.subject}` : "",
    params.orderReference ? `Order Ref: ${params.orderReference}` : "",
    "",
    params.message,
  ]
    .filter(Boolean)
    .join("\n");

  await safeSendEmail({
    to: getAdminEmail(),
    subject: subjectLine,
    html,
    text,
    replyTo: params.email,
  });
}

export async function sendWholesaleApplicationNotification(params: {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  countryCode: string;
  estimatedMonthlyKes: number | null;
  message: string | null;
}): Promise<void> {
  const monthlyLabel =
    params.estimatedMonthlyKes !== null
      ? formatKes(params.estimatedMonthlyKes)
      : "Not specified";

  const html = renderBrandedShell(
    `Wholesale Application · ${params.businessName}`,
    "BHF COLLECTION · WHOLESALE HUB",
    `
      <p style="margin:0 0 16px 0;">A new salon / MUA wholesale application is awaiting review in your Admin Dashboard.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f2ebda;border-radius:12px;padding:14px 18px;margin-bottom:16px;">
        <tr><td style="padding:4px 0;color:#6f584a;">Business / Salon</td><td align="right" style="padding:4px 0;font-weight:600;">${escapeHtml(params.businessName)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Email</td><td align="right" style="padding:4px 0;">${escapeHtml(params.businessEmail)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Phone</td><td align="right" style="padding:4px 0;">${escapeHtml(params.businessPhone)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Country</td><td align="right" style="padding:4px 0;">${escapeHtml(params.countryCode)}</td></tr>
        <tr><td style="padding:4px 0;color:#6f584a;">Est. Monthly Volume</td><td align="right" style="padding:4px 0;font-weight:600;">${escapeHtml(monthlyLabel)}</td></tr>
      </table>
      ${
        params.message
          ? `<p style="margin:0;white-space:pre-line;padding:12px 14px;background-color:#e8dfcc;border-radius:10px;font-size:13px;">${escapeHtml(params.message)}</p>`
          : ""
      }
    `
  );

  const text = [
    `New BHF Wholesale Application`,
    `Business: ${params.businessName}`,
    `Email: ${params.businessEmail}`,
    `Phone: ${params.businessPhone}`,
    `Country: ${params.countryCode}`,
    `Est. Monthly Volume: ${monthlyLabel}`,
    params.message ? `\nMessage:\n${params.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  await safeSendEmail({
    to: getAdminEmail(),
    subject: `New Wholesale Application: ${params.businessName}`,
    html,
    text,
    replyTo: params.businessEmail,
  });
}
