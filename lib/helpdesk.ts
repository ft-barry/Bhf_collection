import { buildHelpdesk, postgresAdapter } from "better-helpdesk";
import pg from "pg";
import { createClient } from "@/lib/supabase/server";
import { normalizeAppOrigin } from "@/lib/security/app-url";

const DEFAULT_PROD_ORIGIN = "https://bhf-collection.vercel.app";

function getHelpdeskAdminUrl(): string {
  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000/helpdesk/";
  }
  const siteOrigin =
    normalizeAppOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeAppOrigin(process.env.NEXT_PUBLIC_APP_URL) ??
    DEFAULT_PROD_ORIGIN;
  return `${siteOrigin}/helpdesk/`;
}

function getAllowedOrigins(): string[] {
  const origins = new Set<string>([
    DEFAULT_PROD_ORIGIN,
    "http://localhost:3000",
  ]);
  const configured =
    normalizeAppOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeAppOrigin(process.env.NEXT_PUBLIC_APP_URL);
  if (configured) {
    origins.add(configured);
  }
  return Array.from(origins);
}

function createPostgresPool(): pg.Pool {
  const connectionString = process.env.HELPDESK_DATABASE_URL?.trim();
  const isLocal =
    !connectionString ||
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return new pg.Pool({
    connectionString,
    // Supabase Postgres requires SSL; rejectUnauthorized: false supports Supabase's pooler certs
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
    max: 5,
  });
}

// Reuse pg.Pool across Next.js hot reloads in development
const globalForHelpdesk = globalThis as typeof globalThis & {
  __bhfHelpdeskPool?: pg.Pool;
};

const pool =
  globalForHelpdesk.__bhfHelpdeskPool ?? createPostgresPool();

if (process.env.NODE_ENV !== "production") {
  globalForHelpdesk.__bhfHelpdeskPool = pool;
}

export const helpdesk = buildHelpdesk({
  db: postgresAdapter({ pool }),
  referencePrefix: "BHF",
  basePath: "/api/helpdesk",
  teamName: { en: "BHF Collection Support" },
  adminUrl: getHelpdeskAdminUrl(),
  inboxes: {
    support: {
      name: { en: "BHF Support" },
      public: true,
      receipt: true,
      allowedOrigins: getAllowedOrigins(),
      title: { en: "BHF Collection Support" },
      replyPromise: {
        en: "Our Nairobi team replies promptly during business hours.",
      },
      privacyUrl: { en: "/policies/privacy" },
    },
  },
  identify: async () => {
    try {
      const supabase = await createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return null;
      }

      // Check active staff membership using the same table/filter that guards /admin
      const [{ data: staffRow }, { data: profile }] = await Promise.all([
        supabase
          .from("staff_members")
          .select("role, is_active")
          .eq("user_id", user.id)
          .eq("is_active", true)
          .maybeSingle(),
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle(),
      ]);

      const isAgent = Boolean(staffRow?.is_active);
      const staffRole = staffRow?.role as
        | "owner"
        | "manager"
        | "catalogue_inventory"
        | "fulfilment"
        | undefined;

      const metaName =
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null;
      const displayName = profile?.full_name ?? metaName ?? null;

      return {
        user: {
          id: user.id,
          email: user.email ?? null,
          emailVerified: Boolean(user.email_confirmed_at),
          name: displayName,
        },
        orgs: [],
        isAgent,
        ...(isAgent
          ? {
              role:
                staffRole === "owner" || staffRole === "manager"
                  ? ("supervisor" as const)
                  : ("agent" as const),
            }
          : {}),
      };
    } catch {
      return null;
    }
  },
});
