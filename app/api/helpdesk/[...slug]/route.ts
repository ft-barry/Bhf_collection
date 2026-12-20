import { NextResponse } from "next/server";
import { helpdesk } from "@/lib/helpdesk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request): Promise<Response> {
  if (!process.env.HELPDESK_DATABASE_URL?.trim()) {
    return NextResponse.json(
      {
        error:
          "Helpdesk database is not configured. Set HELPDESK_DATABASE_URL and run better-helpdesk-migrate.",
      },
      { status: 503 }
    );
  }

  return helpdesk.handler(request);
}

export {
  handle as GET,
  handle as POST,
  handle as PATCH,
  handle as PUT,
  handle as DELETE,
  handle as OPTIONS,
};
