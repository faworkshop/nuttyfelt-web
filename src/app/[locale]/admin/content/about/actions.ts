"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { saveAboutContent, type AboutPageData } from "@/lib/admin/page-content";

export async function saveAboutAction(data: AboutPageData) {
  await requireAdminPage();
  return await saveAboutContent(data);
}
