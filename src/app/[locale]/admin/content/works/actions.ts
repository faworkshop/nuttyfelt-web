"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveWorksContent, type WorksPageData } from "@/lib/admin/page-content";

export async function saveWorksAction(data: WorksPageData) {
  await requireAdminPage();
  return await saveWorksContent(data);
}
