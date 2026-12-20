"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LifeBuoy } from "lucide-react";
import { HelpdeskAdmin } from "better-helpdesk/admin";
import type { StaffRole } from "@/lib/admin/auth";

export default function HelpdeskAdminShell({
  role,
  email,
}: {
  role: StaffRole;
  email: string;
}) {
  return (
    <div className="min-h-screen overflow-x-clip bg-ground text-[#382418]">
      {/* Slim Espresso Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#f2ebda]/12 bg-[#382418] text-[#f2ebda]">
        <div className="container-bhf flex min-h-14 flex-wrap items-center justify-between gap-3 py-2">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#f2ebda]/20 px-3.5 py-1.5 text-[12px] font-medium text-[#f2ebda] transition-colors hover:bg-[#f2ebda]/10"
            >
              <ArrowLeft size={14} />
              Store Admin
            </Link>
            <div className="flex items-center gap-2">
              <LifeBuoy size={16} className="text-[#8cc9ff]" />
              <span className="font-serif text-[17px] font-medium tracking-[0.04em]">
                BHF Support Inbox
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[12px]">
            <span className="hidden text-[#f2ebda]/70 sm:inline">
              {email} ·{" "}
              <span className="capitalize">{role.replace("_", " ")}</span>
            </span>
            <Link
              href="/shop"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[#8cc9ff] px-3.5 py-1.5 font-semibold text-[#382418] hover:bg-[#74bdff]"
            >
              Live Store
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      {/* Helpdesk Admin Workspace */}
      <main className="container-bhf py-6">
        <div className="overflow-hidden rounded-2xl border border-[#382418]/14 bg-[#faf6ee]">
          <HelpdeskAdmin api="/api/helpdesk" basePath="/helpdesk" locale="en" />
        </div>
      </main>
    </div>
  );
}
