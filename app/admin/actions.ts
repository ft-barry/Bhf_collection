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
  reason: string
): Promise<AdminMutationResult> {
  if (!isValidUuid(productId)) {
    return { ok: false, message: "Invalid product ID." };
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
  });

  if (error) {
    console.error("Admin inventory adjustment failed:", error.message);
    return { ok: false, message: "Inventory adjustment failed." };
  }

  revalidatePath("/admin");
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
