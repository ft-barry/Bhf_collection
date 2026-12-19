"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { isValidUuid } from "@/lib/security/validation";
import type { SavedAddress } from "@/lib/addresses";

export type AddressInput = {
  id?: string | null;
  recipient_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string | null;
  city: string;
  region?: string | null;
  delivery_instructions?: string | null;
  is_default?: boolean;
};

export type AddressActionResult = {
  ok: boolean;
  message: string;
  addresses?: SavedAddress[];
};

const MAX_SAVED_ADDRESSES = 10;

async function fetchUserAddresses(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<SavedAddress[]> {
  const { data } = await supabase
    .from("addresses")
    .select(
      "id, recipient_name, phone, address_line_1, address_line_2, city, region, country_code, delivery_instructions, is_default"
    )
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return (data ?? []) as SavedAddress[];
}

export async function saveAddressAction(
  input: AddressInput
): Promise<AddressActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to manage your addresses." };
  }

  const limit = await enforceRateLimit({
    bucket: "account:addresses:write",
    identifier: user.id,
    limit: 25,
    windowMs: 15 * 60 * 1000,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      message: "Too many address updates. Please wait a moment and try again.",
    };
  }

  const editId =
    typeof input.id === "string" && input.id.trim().length > 0
      ? input.id.trim()
      : null;

  if (editId !== null && !isValidUuid(editId)) {
    return { ok: false, message: "Invalid address selection." };
  }

  const recipientName =
    typeof input.recipient_name === "string" ? input.recipient_name.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const addressLine1 =
    typeof input.address_line_1 === "string" ? input.address_line_1.trim() : "";
  const addressLine2 =
    typeof input.address_line_2 === "string"
      ? input.address_line_2.trim() || null
      : null;
  const city = typeof input.city === "string" ? input.city.trim() : "";
  const region =
    typeof input.region === "string" ? input.region.trim() || null : null;
  const deliveryInstructions =
    typeof input.delivery_instructions === "string"
      ? input.delivery_instructions.trim() || null
      : null;

  if (recipientName.length < 2 || recipientName.length > 150) {
    return {
      ok: false,
      message: "Recipient name must be between 2 and 150 characters.",
    };
  }
  if (phone.length < 5 || phone.length > 30) {
    return {
      ok: false,
      message: "Enter a valid Kenya phone number (5 to 30 characters).",
    };
  }
  if (addressLine1.length < 3 || addressLine1.length > 200) {
    return {
      ok: false,
      message: "Street, estate, or building must be 3 to 200 characters.",
    };
  }
  if (addressLine2 && addressLine2.length > 200) {
    return {
      ok: false,
      message: "Landmark or apartment details must be 200 characters or fewer.",
    };
  }
  if (city.length < 2 || city.length > 100) {
    return {
      ok: false,
      message: "Town or city must be between 2 and 100 characters.",
    };
  }
  if (region && region.length > 100) {
    return {
      ok: false,
      message: "County or region must be 100 characters or fewer.",
    };
  }
  if (deliveryInstructions && deliveryInstructions.length > 500) {
    return {
      ok: false,
      message: "Delivery notes must be 500 characters or fewer.",
    };
  }

  const existing = await fetchUserAddresses(supabase, user.id);

  if (!editId && existing.length >= MAX_SAVED_ADDRESSES) {
    return {
      ok: false,
      message: `You can save up to ${MAX_SAVED_ADDRESSES} delivery addresses. Edit or remove an older address first.`,
    };
  }

  const shouldBeDefault = Boolean(input.is_default) || existing.length === 0;

  if (shouldBeDefault) {
    const { error: unsetError } = await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .eq("is_default", true);

    if (unsetError) {
      console.error("Failed to unset previous default address:", unsetError.message);
      return {
        ok: false,
        message: "We couldn't save your address right now. Please try again.",
      };
    }
  }

  if (editId) {
    const owned = existing.some((addr) => addr.id === editId);
    if (!owned) {
      return { ok: false, message: "Address not found." };
    }

    const { error: updateError } = await supabase
      .from("addresses")
      .update({
        recipient_name: recipientName,
        phone,
        address_line_1: addressLine1,
        address_line_2: addressLine2,
        city,
        region,
        country_code: "KE",
        delivery_instructions: deliveryInstructions,
        is_default: shouldBeDefault,
      })
      .eq("id", editId)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Address update failed:", updateError.message);
      return {
        ok: false,
        message: "We couldn't update that address. Please check your details.",
      };
    }
  } else {
    const { error: insertError } = await supabase.from("addresses").insert({
      user_id: user.id,
      recipient_name: recipientName,
      phone,
      address_line_1: addressLine1,
      address_line_2: addressLine2,
      city,
      region,
      country_code: "KE",
      delivery_instructions: deliveryInstructions,
      is_default: shouldBeDefault,
    });

    if (insertError) {
      console.error("Address insert failed:", insertError.message);
      return {
        ok: false,
        message: "We couldn't save that address. Please check your details.",
      };
    }
  }

  const updated = await fetchUserAddresses(supabase, user.id);

  revalidatePath("/account");
  revalidatePath("/checkout");

  return {
    ok: true,
    message: editId ? "Delivery address updated." : "Delivery address saved.",
    addresses: updated,
  };
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<AddressActionResult> {
  if (!isValidUuid(addressId)) {
    return { ok: false, message: "Invalid address selection." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to manage your addresses." };
  }

  const limit = await enforceRateLimit({
    bucket: "account:addresses:write",
    identifier: user.id,
    limit: 25,
    windowMs: 15 * 60 * 1000,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      message: "Too many address updates. Please wait a moment and try again.",
    };
  }

  const { data: target } = await supabase
    .from("addresses")
    .select("id")
    .eq("id", addressId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!target) {
    return { ok: false, message: "Address not found." };
  }

  const { error: unsetError } = await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  if (unsetError) {
    console.error("Failed clearing default address:", unsetError.message);
    return { ok: false, message: "We couldn't update your default address." };
  }

  const { error: setError } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (setError) {
    console.error("Failed setting default address:", setError.message);
    return { ok: false, message: "We couldn't update your default address." };
  }

  const updated = await fetchUserAddresses(supabase, user.id);

  revalidatePath("/account");
  revalidatePath("/checkout");

  return {
    ok: true,
    message: "Default delivery address updated.",
    addresses: updated,
  };
}

export async function deleteAddressAction(
  addressId: string
): Promise<AddressActionResult> {
  if (!isValidUuid(addressId)) {
    return { ok: false, message: "Invalid address selection." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Please sign in to manage your addresses." };
  }

  const limit = await enforceRateLimit({
    bucket: "account:addresses:write",
    identifier: user.id,
    limit: 25,
    windowMs: 15 * 60 * 1000,
  });

  if (!limit.allowed) {
    return {
      ok: false,
      message: "Too many address updates. Please wait a moment and try again.",
    };
  }

  const { data: target } = await supabase
    .from("addresses")
    .select("id, is_default")
    .eq("id", addressId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!target) {
    return { ok: false, message: "Address not found." };
  }

  const { error: deleteError } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (deleteError) {
    console.error("Failed deleting address:", deleteError.message);
    return { ok: false, message: "We couldn't delete that address." };
  }

  // Promote the next most recent address to default if the default was removed
  if (target.is_default) {
    const remaining = await fetchUserAddresses(supabase, user.id);
    if (remaining.length > 0) {
      await supabase
        .from("addresses")
        .update({ is_default: true })
        .eq("id", remaining[0].id)
        .eq("user_id", user.id);
    }
  }

  const updated = await fetchUserAddresses(supabase, user.id);

  revalidatePath("/account");
  revalidatePath("/checkout");

  return {
    ok: true,
    message: "Delivery address removed.",
    addresses: updated,
  };
}
