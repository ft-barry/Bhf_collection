"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAdminStaffContext } from "@/lib/admin/auth";
import {
  isValidUuid,
  sanitizeProductImageUrl,
} from "@/lib/security/validation";

export type AdminMutationResult = {
  ok: boolean;
  message: string;
};

const ALLOWED_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

const ALLOWED_WHOLESALE_DECISIONS = ["approved", "rejected"] as const;
const ALLOWED_SALES_CHANNELS = ["retail", "wholesale"] as const;
const ALLOWED_PRODUCT_STATUSES = ["draft", "active", "archived"] as const;

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string
): Promise<AdminMutationResult> {
  if (!isValidUuid(orderId)) {
    return { ok: false, message: "Invalid order ID." };
  }

  if (
    !ALLOWED_ORDER_STATUSES.includes(
      newStatus as (typeof ALLOWED_ORDER_STATUSES)[number]
    )
  ) {
    return { ok: false, message: "Invalid order status." };
  }

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageOrders) {
    return { ok: false, message: "Insufficient staff permissions." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_order_status", {
    p_order_id: orderId,
    p_new_status: newStatus,
  });

  if (error) {
    console.error("Admin order status update failed:", error.message);
    return { ok: false, message: "Failed to update order status." };
  }

  revalidatePath("/admin");
  revalidatePath("/account");
  return { ok: true, message: `Order updated to ${newStatus}.` };
}

export async function reviewWholesaleAction(
  applicationId: string,
  decision: "approved" | "rejected"
): Promise<AdminMutationResult> {
  if (!isValidUuid(applicationId)) {
    return { ok: false, message: "Invalid application ID." };
  }

  if (
    !ALLOWED_WHOLESALE_DECISIONS.includes(
      decision as (typeof ALLOWED_WHOLESALE_DECISIONS)[number]
    )
  ) {
    return { ok: false, message: "Invalid wholesale decision." };
  }

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canReviewWholesale) {
    return {
      ok: false,
      message: "Only owners and managers can review wholesale applications.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("wholesale_applications")
    .update({
      status: decision,
      reviewed_by: staff.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  if (error) {
    console.error("Admin wholesale review failed:", error.message);
    return { ok: false, message: "Failed to update application." };
  }

  revalidatePath("/admin");
  revalidatePath("/wholesale");
  revalidatePath("/shop");
  return { ok: true, message: `Application marked as ${decision}.` };
}

export async function adjustInventoryAction(
  productId: string,
  quantityDelta: number,
  reason: string,
  variantId: string | null = null
): Promise<AdminMutationResult> {
  if (!isValidUuid(productId)) {
    return { ok: false, message: "Invalid product ID." };
  }

  if (variantId !== null && !isValidUuid(variantId)) {
    return { ok: false, message: "Invalid variant ID." };
  }

  if (
    !Number.isInteger(quantityDelta) ||
    quantityDelta === 0 ||
    quantityDelta < -10_000 ||
    quantityDelta > 10_000
  ) {
    return {
      ok: false,
      message: "Enter a non-zero whole number between -10,000 and 10,000.",
    };
  }

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions for inventory adjustments.",
    };
  }

  const cleanReason =
    typeof reason === "string"
      ? reason.trim().slice(0, 300) || "Admin dashboard stock adjustment"
      : "Admin dashboard stock adjustment";

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_adjust_inventory", {
    p_product_id: productId,
    p_quantity_delta: quantityDelta,
    p_reason: cleanReason,
    p_variant_id: variantId,
  });

  if (error) {
    console.error("Admin inventory adjustment failed:", error.message);
    return { ok: false, message: "Inventory adjustment failed." };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  return {
    ok: true,
    message: `Stock adjusted by ${quantityDelta > 0 ? `+${quantityDelta}` : quantityDelta}.`,
  };
}

export async function updateProductPriceAction(
  productId: string,
  salesChannel: "retail" | "wholesale",
  amount: number,
  minimumQuantity: number,
  variantId: string | null = null
): Promise<AdminMutationResult> {
  if (!isValidUuid(productId)) {
    return { ok: false, message: "Invalid product ID." };
  }

  if (variantId !== null && !isValidUuid(variantId)) {
    return { ok: false, message: "Invalid variant ID." };
  }

  if (
    !ALLOWED_SALES_CHANNELS.includes(
      salesChannel as (typeof ALLOWED_SALES_CHANNELS)[number]
    )
  ) {
    return { ok: false, message: "Invalid sales channel." };
  }

  if (!Number.isFinite(amount) || amount < 0 || amount > 10_000_000) {
    return { ok: false, message: "Enter a valid KES price amount." };
  }

  const safeMinQty = Math.min(
    10_000,
    Math.max(1, Math.floor(Number(minimumQuantity) || 1))
  );

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions for pricing updates.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_upsert_product_price", {
    p_product_id: productId,
    p_sales_channel: salesChannel,
    p_amount: Math.round(amount * 100) / 100,
    p_minimum_quantity: safeMinQty,
    p_currency_code: "KES",
    p_variant_id: variantId,
  });

  if (error) {
    console.error("Admin price upsert failed:", error.message);
    return { ok: false, message: "Failed to save price." };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");
  return {
    ok: true,
    message: `${variantId ? "Variant " : ""}${salesChannel} KES price saved.`,
  };
}

export async function updateProductStatusAction(
  productId: string,
  status: "draft" | "active" | "archived",
  isFeatured: boolean
): Promise<AdminMutationResult> {
  if (!isValidUuid(productId)) {
    return { ok: false, message: "Invalid product ID." };
  }

  if (
    !ALLOWED_PRODUCT_STATUSES.includes(
      status as (typeof ALLOWED_PRODUCT_STATUSES)[number]
    )
  ) {
    return { ok: false, message: "Invalid product status." };
  }

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions for catalogue updates.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_product_status", {
    p_product_id: productId,
    p_status: status,
    p_is_featured: Boolean(isFeatured),
  });

  if (error) {
    console.error("Admin product status update failed:", error.message);
    return { ok: false, message: "Failed to update product status." };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true, message: "Product status updated." };
}

export async function saveProductPrimaryImageAction(
  productId: string,
  imageUrl: string,
  altText: string
): Promise<AdminMutationResult> {
  if (!isValidUuid(productId)) {
    return { ok: false, message: "Invalid product ID." };
  }

  const cleanImageUrl = sanitizeProductImageUrl(imageUrl);
  if (!cleanImageUrl) {
    return {
      ok: false,
      message:
        "Image URL must belong to BHF product storage or local /images/.",
    };
  }

  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions to update product imagery.",
    };
  }

  const cleanAlt =
    typeof altText === "string" ? altText.trim().slice(0, 300) : "";

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_primary_product_image", {
    p_product_id: productId,
    p_image_url: cleanImageUrl,
    p_alt_text: cleanAlt,
  });

  if (error) {
    console.error("Admin primary image update failed:", error.message);
    return { ok: false, message: "Failed to attach uploaded image." };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true, message: "Primary product photo updated." };
}

export type CreateProductInput = {
  name: string;
  slug: string;
  categoryId: string;
  brand?: string | null;
  origin?: string | null;
  description?: string | null;
  variantLabel: string;
  sku?: string | null;
  quantityOnHand: number;
  retailPrice: number;
  wholesalePrice?: number | null;
  wholesaleMinQty?: number;
  isFeatured?: boolean;
};

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ALLOWED_ORIGINS = new Set(["USA_CANADA", "NIGERIA"]);

export async function createProductAction(
  input: CreateProductInput
): Promise<AdminMutationResult & { productId?: string }> {
  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions to create products.",
    };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const slug =
    typeof input.slug === "string" ? input.slug.trim().toLowerCase() : "";
  const brand =
    typeof input.brand === "string" ? input.brand.trim().slice(0, 120) || null : null;
  const rawOrigin =
    typeof input.origin === "string" ? input.origin.trim().toUpperCase() : "";
  const origin = rawOrigin.length > 0 ? rawOrigin : null;
  const description =
    typeof input.description === "string"
      ? input.description.trim().slice(0, 10000) || null
      : null;
  const variantLabel =
    typeof input.variantLabel === "string" && input.variantLabel.trim().length > 0
      ? input.variantLabel.trim()
      : "Standard";
  const sku =
    typeof input.sku === "string" ? input.sku.trim().slice(0, 80) || null : null;

  if (name.length < 2 || name.length > 200) {
    return {
      ok: false,
      message: "Product name must be between 2 and 200 characters.",
    };
  }
  if (!SLUG_REGEX.test(slug) || slug.length > 160) {
    return {
      ok: false,
      message:
        "Slug must use lowercase letters, numbers, and hyphens only (e.g. velvet-matte-lipstick).",
    };
  }
  if (!isValidUuid(input.categoryId)) {
    return { ok: false, message: "Select a valid product category." };
  }
  if (origin !== null && !ALLOWED_ORIGINS.has(origin)) {
    return { ok: false, message: "Invalid origin selection." };
  }
  if (variantLabel.length < 1 || variantLabel.length > 150) {
    return {
      ok: false,
      message: "Shade or size label must be between 1 and 150 characters.",
    };
  }
  if (
    !Number.isInteger(input.quantityOnHand) ||
    input.quantityOnHand < 0 ||
    input.quantityOnHand > 100_000
  ) {
    return {
      ok: false,
      message: "Initial stock must be a whole number between 0 and 100,000.",
    };
  }
  if (
    !Number.isFinite(input.retailPrice) ||
    input.retailPrice <= 0 ||
    input.retailPrice > 10_000_000
  ) {
    return {
      ok: false,
      message: "Enter a valid positive retail KES price.",
    };
  }

  let cleanWholesale: number | null = null;
  if (
    input.wholesalePrice !== undefined &&
    input.wholesalePrice !== null &&
    !Number.isNaN(input.wholesalePrice)
  ) {
    if (
      !Number.isFinite(input.wholesalePrice) ||
      input.wholesalePrice <= 0 ||
      input.wholesalePrice > 10_000_000
    ) {
      return {
        ok: false,
        message: "Wholesale KES price must be a positive number.",
      };
    }
    cleanWholesale = Math.round(input.wholesalePrice * 100) / 100;
  }

  const safeMinQty = Math.min(
    10_000,
    Math.max(1, Math.floor(Number(input.wholesaleMinQty) || 3))
  );

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_create_product", {
    p_name: name,
    p_slug: slug,
    p_category_id: input.categoryId,
    p_brand: brand,
    p_origin: origin,
    p_description: description,
    p_variant_label: variantLabel,
    p_sku: sku,
    p_quantity_on_hand: input.quantityOnHand,
    p_retail_price: Math.round(input.retailPrice * 100) / 100,
    p_wholesale_price: cleanWholesale,
    p_wholesale_min_qty: safeMinQty,
    p_is_featured: Boolean(input.isFeatured),
  });

  if (error) {
    console.error("Admin create product failed:", error.message);
    const lower = error.message.toLowerCase();
    if (lower.includes("duplicate") || lower.includes("unique")) {
      return {
        ok: false,
        message:
          "A product with that slug or SKU already exists. Choose a unique slug/SKU.",
      };
    }
    return {
      ok: false,
      message: "We couldn't create that product. Check your inputs and try again.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");

  const productId =
    data && typeof data === "object" && "product_id" in data
      ? String((data as { product_id: unknown }).product_id)
      : undefined;

  return {
    ok: true,
    message: `"${name}" created and live in the catalogue.`,
    productId,
  };
}

export type CreateVariantInput = {
  productId: string;
  name: string;
  sku?: string | null;
  quantityOnHand: number;
  retailPrice: number;
  wholesalePrice?: number | null;
  wholesaleMinQty?: number;
};

export async function createVariantAction(
  input: CreateVariantInput
): Promise<AdminMutationResult> {
  const staff = await getAdminStaffContext();
  if (!staff || !staff.canManageCatalogue) {
    return {
      ok: false,
      message: "Insufficient permissions to add product shades or variants.",
    };
  }

  if (!isValidUuid(input.productId)) {
    return { ok: false, message: "Invalid product ID." };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const sku =
    typeof input.sku === "string" ? input.sku.trim().slice(0, 80) || null : null;

  if (name.length < 1 || name.length > 150) {
    return {
      ok: false,
      message: "Shade or variant label must be between 1 and 150 characters.",
    };
  }
  if (
    !Number.isInteger(input.quantityOnHand) ||
    input.quantityOnHand < 0 ||
    input.quantityOnHand > 100_000
  ) {
    return {
      ok: false,
      message: "Stock must be a whole number between 0 and 100,000.",
    };
  }
  if (
    !Number.isFinite(input.retailPrice) ||
    input.retailPrice <= 0 ||
    input.retailPrice > 10_000_000
  ) {
    return {
      ok: false,
      message: "Enter a valid positive retail KES price.",
    };
  }

  let cleanWholesale: number | null = null;
  if (
    input.wholesalePrice !== undefined &&
    input.wholesalePrice !== null &&
    !Number.isNaN(input.wholesalePrice)
  ) {
    if (
      !Number.isFinite(input.wholesalePrice) ||
      input.wholesalePrice <= 0 ||
      input.wholesalePrice > 10_000_000
    ) {
      return {
        ok: false,
        message: "Wholesale KES price must be a positive number.",
      };
    }
    cleanWholesale = Math.round(input.wholesalePrice * 100) / 100;
  }

  const safeMinQty = Math.min(
    10_000,
    Math.max(1, Math.floor(Number(input.wholesaleMinQty) || 3))
  );

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_variant", {
    p_product_id: input.productId,
    p_name: name,
    p_sku: sku,
    p_quantity_on_hand: input.quantityOnHand,
    p_retail_price: Math.round(input.retailPrice * 100) / 100,
    p_wholesale_price: cleanWholesale,
    p_wholesale_min_qty: safeMinQty,
  });

  if (error) {
    console.error("Admin create variant failed:", error.message);
    const lower = error.message.toLowerCase();
    if (lower.includes("duplicate") || lower.includes("unique")) {
      return {
        ok: false,
        message: "That SKU already exists on another variant. Use a unique SKU.",
      };
    }
    return {
      ok: false,
      message: "We couldn't add that shade/variant. Please try again.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");

  return {
    ok: true,
    message: `Added shade/variant "${name}".`,
  };
}
