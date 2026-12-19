import { createClient } from "@/lib/supabase/server";

export type StaffRole = "owner" | "manager" | "catalogue_inventory" | "fulfilment";

export type AdminStaffContext = {
  userId: string;
  email: string;
  role: StaffRole;
  canManageOrders: boolean;
  canReviewWholesale: boolean;
  canManageCatalogue: boolean;
};

export async function getAdminStaffContext(): Promise<AdminStaffContext | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const { data: staffRow, error: staffError } = await supabase
      .from("staff_members")
      .select("role, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (staffError || !staffRow) return null;

    const role = staffRow.role as StaffRole;

    return {
      userId: user.id,
      email: user.email ?? "",
      role,
      canManageOrders: role === "owner" || role === "manager" || role === "fulfilment",
      canReviewWholesale: role === "owner" || role === "manager",
      canManageCatalogue:
        role === "owner" || role === "manager" || role === "catalogue_inventory",
    };
  } catch {
    return null;
  }
}
