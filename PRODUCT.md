# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

BHF Collection serves two co-equal customer audiences in Kenya, supported by internal store operators:

- **Retail beauty shoppers in Kenya:** Individuals buying authentic makeup, skincare, nail, and lace/wig-care essentials for everyday routines and occasion wear without counterfeit risk, international shipping delays, or "DM for price" friction.
- **Wholesale & trade buyers in Kenya:** Makeup artists (MUAs), hairstylists, beauty salons, boutique retailers, and resellers applying for trade status to restock in bulk with tiered KES pricing via the Wholesale Hub.
- **Internal BHF store staff:** Role-scoped team members (`owner`, `manager`, `catalogue_inventory`, `fulfilment`) operating `/admin` to manage orders, review wholesale applications, update stock and KES pricing, respond to enquiries, and upload product photography.

## Product Purpose

BHF Collection is a self-serve Kenyan beauty e-commerce storefront and wholesale portal. It gives retail shoppers and approved beauty professionals a single reliable website to browse live shade availability, reserve inventory immediately at checkout, track orders, and access trade pricing — replacing manual Instagram DM ordering.

Success means dependable self-serve website ordering across Kenya, growing approved wholesale accounts through the Wholesale Hub, and accurate real-time inventory and order fulfilment for the BHF team.

## Positioning

BHF Collection brings together authentic, hard-to-find global and African beauty staples in Kenya without international shipping delays or counterfeit risk:

- **Verified international makeup brands:** Including Milani, L'Oréal Paris, Beauty Creations, L.A. Girl, CoverGirl, L.A. Colors, KleanColor, Amuse Cosmetics, The Crème Shop, and Bella Forever.
- **Melanin-rich African complexion and lip brands:** Including Josephine's Collection and Avour Beauty.
- **Bleach-free lace & wig-install essentials:** Including Perfect Line Swiss's 2-in-1 Lace Wig Grid & Knot Concealer system alongside lace wigs and wig-care essentials.

Unlike typical Kenyan Instagram beauty sellers with manual "DM for price" workflows, BHF Collection offers a self-serve storefront with live shade availability, instant stock reservation, order tracking, Kenya-wide delivery, M-Pesa/card readiness, and a built-in Wholesale Hub for approved MUAs, stylists, salons, and resellers.

## Operating Context

- **Market & currency:** Kenya (`KES`) for retail and wholesale customers. (The checkout schema also supports `USD`, `CAD`, `GBP`, and `EUR`, though Kenya/KES is the confirmed launch market.)
- **Channel split:** Instagram (`@bhf_collection`) is for community, shade inspiration, and updates; product discovery, ordering, and wholesale applications happen on the BHF website.
- **Core customer workflows:** Browse `/shop` and `/shop/[slug]` by category and shade, create/sign into an account (`/signup`, `/login`), place orders with live stock reservation (`/checkout`), manage profile and view order history (`/account`), submit support enquiries with optional order reference (`/contact`), and apply for trade access (`/wholesale`).
- **Core staff workflows:** Role-gated `/admin` portal for order fulfilment, wholesale partner approvals/rejections, catalogue activation/pricing/stock updates, customer enquiry review, and product image uploads to Supabase Storage.

## Capabilities and Constraints

### Confirmed Capabilities
- **Catalogue:** 42 active products across 9 categories (`Face`, `Eyes`, `Lips`, `Nails`, `Skincare`, `Hair & Wig Care`, `Tools & Accessories`, `Bundles & Deals`, `Wholesale Hub`) stored in Supabase Postgres with category, brand, shade/variant, and finish metadata.
- **Checkout & inventory:** Account-gated checkout (`/checkout` → `/api/checkout` → `create_checkout_order` RPC) with Kenya delivery form, idempotency keys, atomic stock reservation, and BHF order numbers.
- **Wholesale access control:** Wholesale KES prices are protected by Supabase RLS and unlock automatically in the storefront once a customer's `/wholesale` application is approved by staff.
- **Payments (schema ready, gateway integration pending):** Planned for M-Pesa and Visa/Mastercard.
- **Media storage:** Supabase Storage public `product-images` bucket (`5 MB` limit, `webp`/`jpeg`/`png`/`avif`, staff-only write RLS).

### Undecided Facts (Do Not Hardcode Into UI Copy)
- Exact delivery fees, free-shipping threshold, and Nairobi vs. nationwide delivery timelines.
- Physical pickup address, WhatsApp/phone support number, and return/refund policy window.
- Final payment gateway provider (M-Pesa / card checkout webhook integration is planned next).
- Full wholesale minimum order quantities (MOQs) and tiered wholesale pricing across every SKU.

## Brand Commitments

- **Brand name & mark:** `BHF COLLECTION` (emblem at `public/images/brand/BHF-logo.png`).
- **Community handle:** Instagram `@bhf_collection` (community and inspiration only; never direct purchasing to DMs).
- **Homepage copy guardrail:** Do **not** mention "USA & Canada imports" on the homepage.
- **Truthfulness guardrail:** Never invent customer reviews/testimonials, stock guarantees, unverified addresses or phone numbers, delivery timelines/fees, return windows, or unlisted categories.
- **Design system:** Visual tokens, typography, and layout rules live separately in `DESIGN.md` (Minimal Luxe direction).

## Evidence on Hand

- **Brand emblem:** `public/images/brand/BHF-logo.png`.
- **Structured product catalogue:** 42 products and 9 categories in `supabase/migrations/` (starting at `20261217220000_catalogue_foundation.sql`).
- **Editorial & campaign imagery:** Licensed Pexels portraits in `public/images/bhf/*.webp` (tracked in `IMAGE_REFERENCES.md`).
- **Starter product imagery (placeholders):** Unbranded studio WebP placeholders in `public/images/products/*.webp` used until real per-SKU photography is uploaded to the Supabase `product-images` bucket.
- **Explicit absences (do not fabricate):** Real per-SKU brand photographs are not yet uploaded; no verified customer reviews or testimonials exist; no public physical pickup address, phone/WhatsApp number, shipping rate table, or return policy copy has been finalized.

## Product Principles

1. **Zero "DM for price" friction:** Surface real prices, shade options, and availability directly on the website so buyers can act without manual messaging.
2. **Authenticity without invention:** Lead with verified global and African beauty brands and accurate catalogue facts; never fill operational or social-proof gaps with fabricated claims.
3. **One storefront for retail and trade:** Serve individual Kenyan shoppers and approved MUAs, stylists, salons, and resellers seamlessly in one platform while keeping trade pricing gated to approved accounts.
4. **Curated for Kenyan beauty:** Pair global beauty staples with melanin-rich complexion lines and seamless, bleach-free lace/wig-install essentials.
5. **Promises match live capabilities:** Reserve stock reliably at checkout and only publish payment, shipping, pickup, or return terms once confirmed and operational.

## Accessibility & Inclusion

- **Target standard:** WCAG 2.2 AA across storefront, checkout, account, wholesale, and staff admin surfaces.
- **Confirmed requirements:** Minimum `44px` interactive touch targets, AA contrast on text and labels, clear `:focus-visible` indicators, keyboard-dismissible dialogs with proper ARIA roles/labels, accessible form validation preserving user input on error, and `prefers-reduced-motion` support.
