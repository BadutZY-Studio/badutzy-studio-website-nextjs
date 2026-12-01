import { buildLlmsTxt, textHeaders } from "@/lib/llms";

export const dynamic = "force-static";

/** Served at /llms.txt. */
export function GET() {
  return new Response(buildLlmsTxt(), { headers: textHeaders });
}
