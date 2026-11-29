"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPage } from "@/lib/admin/auth";
import { clearHomeHero } from "@/lib/admin/home-hero";

export async function clearHomeHeroAction() {
  await requireAdminPage();
  await clearHomeHero();
  revalidatePath("/admin/works");
  revalidatePath("/");
}
