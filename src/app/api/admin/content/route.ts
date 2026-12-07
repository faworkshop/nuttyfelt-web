import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { pageContent } from "@/db/schema";
import { e2eAdminBypassEnabled, requireAdminApi } from "@/lib/admin/auth";

export async function POST(request: NextRequest) {
  const gate = await requireAdminApi();
  if ("error" in gate && gate.error) return gate.error;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.reset === true) {
    const keys = ["home", "works", "about", "process", "faq", "halo"];
    for (const k of keys) {
      try {
        fs.unlinkSync(path.join(process.cwd(), ".next", `e2e-content-${k}.json`));
      } catch {
        // ignore
      }
    }

    if (!e2eAdminBypassEnabled() || process.env.DATABASE_URL) {
      try {
        const db = getDb();
        await db.delete(pageContent);
      } catch {
        // ignore
      }
    }
    return NextResponse.json({ success: true, reset: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
