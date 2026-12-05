import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getLiveOfferingFacts, saveOfferingFacts } from "@/lib/admin/offering";
import { OFFERING_FACTS, type OfferingFacts } from "@/lib/offering";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate && gate.error) return gate.error;

  const facts = await getLiveOfferingFacts();
  return NextResponse.json({ facts });
}

export async function POST(request: NextRequest) {
  const gate = await requireAdminApi();
  if ("error" in gate && gate.error) return gate.error;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.reset === true) {
    const res = await saveOfferingFacts(OFFERING_FACTS);
    return NextResponse.json(res);
  }

  if (!body.facts || typeof body.facts !== "object") {
    return NextResponse.json(
      { error: "facts object is required" },
      { status: 400 },
    );
  }

  const res = await saveOfferingFacts(body.facts as OfferingFacts);
  if (!res.success) {
    return NextResponse.json({ errors: res.errors }, { status: 400 });
  }

  return NextResponse.json(res);
}
