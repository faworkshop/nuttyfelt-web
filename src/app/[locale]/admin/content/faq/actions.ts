"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveFaqPageData, type FaqPageData } from "@/lib/admin/page-content";

export async function saveFaqAction(data: FaqPageData) {
  await requireAdminPage();
  return await saveFaqPageData(data);
}
