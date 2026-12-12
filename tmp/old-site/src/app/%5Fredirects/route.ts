import { getRedirectRules } from "@/content/maintenance";

export const dynamic = "force-static";

// Exported as out/_redirects, which Cloudflare static assets apply before serving files.
export function GET() {
  return new Response(getRedirectRules(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
