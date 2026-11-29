import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { homeHero, type HomeHero } from "@/db/schema";
import { e2eAdminBypassEnabled } from "@/lib/admin/auth";
import { deleteObject } from "@/lib/r2-objects";
import { studioPublicPath } from "@/lib/studio-uploads";

/** Playwright CI has no Neon — skip DB reads when bypass is on. */
function e2eSkipDb() {
  return e2eAdminBypassEnabled() && !process.env.DATABASE_URL;
}

export async function getHomeHero(): Promise<HomeHero | null> {
  if (e2eSkipDb()) return null;
  const db = getDb();
  const [row] = await db.select().from(homeHero).limit(1);
  return row ?? null;
}

/** Public home full-bleed hero URL (dedicated site asset). */
export async function getHomeHeroImageUrl(): Promise<string | null> {
  const row = await getHomeHero();
  return row ? studioPublicPath(row.storageKey) : null;
}

export async function setHomeHero(input: {
  storageKey: string;
  contentType: string;
}): Promise<HomeHero> {
  const db = getDb();
  const existing = await getHomeHero();
  const previousKey = existing?.storageKey;

  let row: HomeHero;
  if (existing) {
    const [updated] = await db
      .update(homeHero)
      .set({
        storageKey: input.storageKey,
        contentType: input.contentType,
        updatedAt: new Date(),
      })
      .where(eq(homeHero.id, existing.id))
      .returning();
    row = updated!;
  } else {
    const [created] = await db
      .insert(homeHero)
      .values({
        storageKey: input.storageKey,
        contentType: input.contentType,
      })
      .returning();
    row = created!;
  }

  if (previousKey && previousKey !== input.storageKey) {
    try {
      await deleteObject(previousKey);
    } catch {
      // Best-effort cleanup of the replaced object
    }
  }

  return row;
}

export async function clearHomeHero(): Promise<HomeHero | null> {
  const existing = await getHomeHero();
  if (!existing) return null;

  const db = getDb();
  const [deleted] = await db
    .delete(homeHero)
    .where(eq(homeHero.id, existing.id))
    .returning();

  try {
    await deleteObject(existing.storageKey);
  } catch {
    // Best-effort cleanup
  }

  return deleted ?? null;
}
