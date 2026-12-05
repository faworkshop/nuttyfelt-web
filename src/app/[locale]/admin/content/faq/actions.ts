"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveCustomFaqs, type CustomFaqItem } from "@/lib/admin/page-content";

export async function saveFaqAction(items: CustomFaqItem[]) {
  await requireAdminPage();
  return await saveCustomFaqs(items);
}
