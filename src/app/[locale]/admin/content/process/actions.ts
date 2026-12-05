"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveProcessContent, type ProcessPageData } from "@/lib/admin/page-content";

export async function saveProcessAction(data: ProcessPageData) {
  await requireAdminPage();
  return await saveProcessContent(data);
}
