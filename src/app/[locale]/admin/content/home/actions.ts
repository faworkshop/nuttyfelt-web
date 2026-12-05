"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveHomeContent, type HomePageData } from "@/lib/admin/page-content";

export async function saveHomeAction(data: HomePageData) {
  await requireAdminPage();
  return await saveHomeContent(data);
}
