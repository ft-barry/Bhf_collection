declare module "better-helpdesk/next" {
  import type { NextConfig } from "next";
  export function withHelpdesk(nextConfig?: NextConfig): NextConfig;
}
