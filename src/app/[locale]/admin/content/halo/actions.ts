"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveHaloContent, type HaloPageData } from "@/lib/admin/page-content";

export async function saveHaloAction(data: HaloPageData) {
  await requireAdminPage();
  return await saveHaloContent(data);
}
