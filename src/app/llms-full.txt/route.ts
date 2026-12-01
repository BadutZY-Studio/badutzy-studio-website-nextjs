import { buildLlmsFullTxt, textHeaders } from "@/lib/llms";

export const dynamic = "force-static";

/** Served at /llms-full.txt. */
export function GET() {
  return new Response(buildLlmsFullTxt(), { headers: textHeaders });
}
