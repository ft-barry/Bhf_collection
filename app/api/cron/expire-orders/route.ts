import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorizedCronRequest(request: NextRequest): boolean {
  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret || expectedSecret.length < 16) {
    return false;
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const suppliedToken = authHeader.slice("Bearer ".length).trim();
  const expectedBuf = Buffer.from(expectedSecret, "utf8");
  const suppliedBuf = Buffer.from(suppliedToken, "utf8");

  if (expectedBuf.length !== suppliedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, suppliedBuf);
}

async function handleExpireOrders(request: NextRequest) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json(
      { error: "Cron endpoint is not configured." },
      { status: 503 }
    );
  }

  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Service credentials are not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc("expire_pending_checkout_orders", {
    p_limit: 200,
  });

  if (error) {
    console.error("Order expiry cron failed:", error.message);
    return NextResponse.json(
      { error: "Failed to expire pending orders." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    expired_count: typeof data === "number" ? data : 0,
  });
}

export async function GET(request: NextRequest) {
  return handleExpireOrders(request);
}

export async function POST(request: NextRequest) {
  return handleExpireOrders(request);
}
