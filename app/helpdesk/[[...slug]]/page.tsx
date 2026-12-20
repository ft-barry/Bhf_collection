import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminStaffContext } from "@/lib/admin/auth";
import HelpdeskAdminShell from "@/components/helpdesk/HelpdeskAdminShell";

export const dynamic = "force-dynamic";

export default async function HelpdeskAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/helpdesk");
  }

  const staff = await getAdminStaffContext();
  if (!staff) {
    redirect("/account");
  }

  return <HelpdeskAdminShell role={staff.role} email={staff.email} />;
}
