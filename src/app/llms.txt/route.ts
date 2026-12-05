import { connection } from "next/server";
import { getLiveOfferingFacts } from "@/lib/admin/offering";
import { generateLlmsTxt } from "@/lib/offering";

export async function GET() {
  await connection();
  const facts = await getLiveOfferingFacts();
  const content = generateLlmsTxt(facts);
  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
