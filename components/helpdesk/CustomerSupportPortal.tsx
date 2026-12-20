"use client";

import { HelpdeskConversations } from "better-helpdesk/widget";

export default function CustomerSupportPortal() {
  return (
    <div className="min-h-80 overflow-hidden rounded-2xl border border-[#382418]/14 bg-[#faf6ee] p-4 sm:p-6">
      <HelpdeskConversations
        api="/api/helpdesk"
        inbox="support"
        locale="en"
      />
    </div>
  );
}
