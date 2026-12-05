import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { pageContent } from "@/db/schema";
import { e2eAdminBypassEnabled } from "@/lib/admin/auth";
import { studioPublicPath } from "@/lib/studio-uploads";

function e2eSkipDb() {
  return e2eAdminBypassEnabled() && !process.env.DATABASE_URL;
}

const E2E_DIR = path.join(process.cwd(), ".next");

function getE2eFilePath(key: string) {
  return path.join(E2E_DIR, `e2e-content-${key}.json`);
}

// ==========================================
// 1. ABOUT PAGE CONTENT
// ==========================================
export type AboutPageData = {
  titleZh: string;
  titleEn: string;
  ledeZh: string;
  ledeEn: string;
  bodyZh: string;
  bodyEn: string;
  portraitStorageKey: string | null;
  portraitContentType?: string | null;
};

export const DEFAULT_ABOUT_DATA: AboutPageData = {
  titleZh: "關於",
  titleEn: "About",
  ledeZh: "在香港的小工作室裏，把你最熟悉的那張臉，一針一針慢慢製作出來。",
  ledeEn:
    "In a small Hong Kong studio, recreating the face you know best, one slow poke at a time.",
  bodyZh:
    "nuttyfelt 專注貓的擬真羊毛氈半身肖像，以銅金光環與小畫架呈現。每件按你的照片手工製作；社交平台仍是日常分享的地方，這個網站則放上清楚的事實與訂製入口。",
  bodyEn:
    "nuttyfelt focuses on realistic needle-felted cat half-bust portraits on a brass/gold halo with an easel stand. Each piece is handmade from your photos; Instagram and Threads remain the daily social home, and this site holds clear facts and the commission intake.",
  portraitStorageKey: null,
};

export async function getLiveAboutContent(): Promise<{
  data: AboutPageData;
  imageUrl: string;
}> {
  let content = DEFAULT_ABOUT_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("about");
      if (fs.existsSync(file)) {
        content = { ...DEFAULT_ABOUT_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "about")).limit(1);
      if (row?.data) {
        content = { ...DEFAULT_ABOUT_DATA, ...JSON.parse(row.data) };
      }
    } catch {
      try {
        const file = getE2eFilePath("about");
        if (fs.existsSync(file)) {
          content = { ...DEFAULT_ABOUT_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
        }
      } catch {
        // ignore
      }
    }
  }

  const imageUrl = content.portraitStorageKey
    ? studioPublicPath(content.portraitStorageKey)
    : "/images/about-portrait.jpg";

  return { data: content, imageUrl };
}

export async function saveAboutContent(data: AboutPageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.titleZh.trim()) errors.push("Title (Chinese) is required.");
  if (!data.titleEn.trim()) errors.push("Title (English) is required.");
  if (!data.ledeZh.trim()) errors.push("Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("Lede (English) is required.");
  if (!data.bodyZh.trim()) errors.push("Body (Chinese) is required.");
  if (!data.bodyEn.trim()) errors.push("Body (English) is required.");

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("about"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "about")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "about"));
      } else {
        await db.insert(pageContent).values({ id: "about", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("about"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/about");
  revalidatePath("/en/about");
  revalidatePath("/admin/content/about");
  return { success: true };
}

// ==========================================
// 2. PROCESS PAGE CONTENT
// ==========================================
export type CraftPhoto = {
  storageKey: string | null;
  altZh: string;
  altEn: string;
};

export type ProcessPageData = {
  titleZh: string;
  titleEn: string;
  ledeZh: string;
  ledeEn: string;
  photos: [CraftPhoto, CraftPhoto, CraftPhoto];
};

export const DEFAULT_PROCESS_DATA: ProcessPageData = {
  titleZh: "製作過程",
  titleEn: "Process",
  ledeZh: "下單前想知道的都在這裏：價格、檔期、修改與交收。",
  ledeEn:
    "Everything you want to know before commissioning: price, timing, revisions, and delivery.",
  photos: [
    { storageKey: null, altZh: "羊毛細節", altEn: "Wool detailing" },
    { storageKey: null, altZh: "製作過程", altEn: "Needle felting craft" },
    { storageKey: null, altZh: "毛色比對", altEn: "Wool color matching" },
  ],
};

export async function getLiveProcessContent(): Promise<{
  data: ProcessPageData;
  photoUrls: [string, string, string];
}> {
  let content = DEFAULT_PROCESS_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("process");
      if (fs.existsSync(file)) {
        content = { ...DEFAULT_PROCESS_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "process")).limit(1);
      if (row?.data) {
        content = { ...DEFAULT_PROCESS_DATA, ...JSON.parse(row.data) };
      }
    } catch {
      try {
        const file = getE2eFilePath("process");
        if (fs.existsSync(file)) {
          content = { ...DEFAULT_PROCESS_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
        }
      } catch {
        // ignore
      }
    }
  }

  const defaultFallbacks = [
    "/images/process-1.jpg",
    "/images/process-2.jpg",
    "/images/process-3.jpg",
  ] as const;

  const photoUrls: [string, string, string] = [
    content.photos[0]?.storageKey ? studioPublicPath(content.photos[0].storageKey) : defaultFallbacks[0],
    content.photos[1]?.storageKey ? studioPublicPath(content.photos[1].storageKey) : defaultFallbacks[1],
    content.photos[2]?.storageKey ? studioPublicPath(content.photos[2].storageKey) : defaultFallbacks[2],
  ];

  return { data: content, photoUrls };
}

export async function saveProcessContent(data: ProcessPageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.titleZh.trim()) errors.push("Title (Chinese) is required.");
  if (!data.titleEn.trim()) errors.push("Title (English) is required.");
  if (!data.ledeZh.trim()) errors.push("Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("Lede (English) is required.");

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("process"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "process")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "process"));
      } else {
        await db.insert(pageContent).values({ id: "process", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("process"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/process");
  revalidatePath("/en/process");
  revalidatePath("/admin/content/process");
  return { success: true };
}

// ==========================================
// 3. CUSTOM FAQ CONTENT
// ==========================================
export type CustomFaqItem = {
  id: string;
  qZh: string;
  qEn: string;
  aZh: string;
  aEn: string;
  visible: boolean;
  sortOrder: number;
};

export async function getLiveCustomFaqs(): Promise<CustomFaqItem[]> {
  let list: CustomFaqItem[] = [];

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("faq");
      if (fs.existsSync(file)) {
        list = JSON.parse(fs.readFileSync(file, "utf-8"));
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "faq")).limit(1);
      if (row?.data) {
        list = JSON.parse(row.data);
      }
    } catch {
      try {
        const file = getE2eFilePath("faq");
        if (fs.existsSync(file)) {
          list = JSON.parse(fs.readFileSync(file, "utf-8"));
        }
      } catch {
        // ignore
      }
    }
  }

  return list.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveCustomFaqs(items: CustomFaqItem[]): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.qZh.trim()) errors.push(`Question #${i + 1} (Chinese) cannot be empty.`);
    if (!item.qEn.trim()) errors.push(`Question #${i + 1} (English) cannot be empty.`);
    if (!item.aZh.trim()) errors.push(`Answer #${i + 1} (Chinese) cannot be empty.`);
    if (!item.aEn.trim()) errors.push(`Answer #${i + 1} (English) cannot be empty.`);
  }

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(items);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("faq"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "faq")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "faq"));
      } else {
        await db.insert(pageContent).values({ id: "faq", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("faq"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/faq");
  revalidatePath("/en/faq");
  revalidatePath("/admin/content/faq");
  return { success: true };
}

// ==========================================
// 4. HALO PAGE CONTENT
// ==========================================
export type HaloPageData = {
  titleZh: string;
  titleEn: string;
  ledeZh: string;
  ledeEn: string;
  body1Zh: string;
  body1En: string;
  body2Zh: string;
  body2En: string;
  bannerStorageKey: string | null;
  displayStorageKey: string | null;
};

export const DEFAULT_HALO_DATA: HaloPageData = {
  titleZh: "光環",
  titleEn: "The halo",
  ledeZh: "一個金屬光環板與實木畫架，讓貓咪的立體肖像如藝術品般安放家中。",
  ledeEn:
    "A metal halo plate and solid wood easel, displaying the dimensional portrait like a quiet piece of art at home.",
  body1Zh:
    "每一隻貓的毛色和眼神都是獨一無二的，但牠們帶給我們的溫暖與陪伴，都值得一個永恆的位置。",
  body1En:
    "Every cat's coat and gaze are one of a kind, but the warmth and companionship they give us deserve a permanent place.",
  body2Zh:
    "所以我選用銅金光環，配上木質畫架。把這份記憶，像一幅畫一樣安放在家裏最溫暖的角落。",
  body2En:
    "That is why I chose a brass halo with a wooden easel. Place this memory like a quiet painting in the warmest corner of your home.",
  bannerStorageKey: null,
  displayStorageKey: null,
};

export async function getLiveHaloContent(): Promise<{
  data: HaloPageData;
  bannerUrl: string;
  displayUrl: string;
}> {
  let content = DEFAULT_HALO_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("halo");
      if (fs.existsSync(file)) {
        content = { ...DEFAULT_HALO_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "halo")).limit(1);
      if (row?.data) {
        content = { ...DEFAULT_HALO_DATA, ...JSON.parse(row.data) };
      }
    } catch {
      try {
        const file = getE2eFilePath("halo");
        if (fs.existsSync(file)) {
          content = { ...DEFAULT_HALO_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
        }
      } catch {
        // ignore
      }
    }
  }

  const bannerUrl = content.bannerStorageKey
    ? studioPublicPath(content.bannerStorageKey)
    : "/images/halo-banner.jpg";

  const displayUrl = content.displayStorageKey
    ? studioPublicPath(content.displayStorageKey)
    : "/images/halo-chestnut-and-yiyi.jpg";

  return { data: content, bannerUrl, displayUrl };
}

export async function saveHaloContent(data: HaloPageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.titleZh.trim()) errors.push("Title (Chinese) is required.");
  if (!data.titleEn.trim()) errors.push("Title (English) is required.");
  if (!data.ledeZh.trim()) errors.push("Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("Lede (English) is required.");
  if (!data.body1Zh.trim()) errors.push("Paragraph 1 (Chinese) is required.");
  if (!data.body1En.trim()) errors.push("Paragraph 1 (English) is required.");
  if (!data.body2Zh.trim()) errors.push("Paragraph 2 (Chinese) is required.");
  if (!data.body2En.trim()) errors.push("Paragraph 2 (English) is required.");

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("halo"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "halo")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "halo"));
      } else {
        await db.insert(pageContent).values({ id: "halo", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("halo"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/halo");
  revalidatePath("/en/halo");
  revalidatePath("/admin/content/halo");
  return { success: true };
}
