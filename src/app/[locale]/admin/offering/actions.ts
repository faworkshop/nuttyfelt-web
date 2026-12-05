"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveOfferingFacts } from "@/lib/admin/offering";
import type { OfferingFacts } from "@/lib/offering";

export async function saveOfferingAction(facts: OfferingFacts) {
  await requireAdminPage();
  return await saveOfferingFacts(facts);
}
