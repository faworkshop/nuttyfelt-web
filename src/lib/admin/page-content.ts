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
// 1. HOME PAGE CONTENT
// ==========================================
export type HomePageData = {
  headlineZh: string;
  headlineEn: string;
  ledeZh: string;
  ledeEn: string;
  ctaPrimaryZh: string;
  ctaPrimaryEn: string;
  ctaSecondaryZh: string;
  ctaSecondaryEn: string;
  howTitleZh: string;
  howTitleEn: string;
  howBodyZh: string;
  howBodyEn: string;
  how1Zh: string;
  how1En: string;
  how2Zh: string;
  how2En: string;
  how3Zh: string;
  how3En: string;
  howLinkZh: string;
  howLinkEn: string;
  capacityQuoteZh: string;
  capacityQuoteEn: string;
  capacityCtaZh: string;
  capacityCtaEn: string;
};

export const DEFAULT_HOME_DATA: HomePageData = {
  headlineZh: "栩栩如生的羊毛氈貓咪肖像",
  headlineEn: "Realistic needle-felted cat portraits",
  ledeZh:
    "把貓咪的神態、毛流與眼神，一針一針慢慢立體重現。定製羊毛氈半身肖像，配黃銅光環與原木畫架。",
  ledeEn:
    "A handmade portrait of your cat: realistic wool, a polished metal halo, and a small easel stand.",
  ctaPrimaryZh: "預約訂製",
  ctaPrimaryEn: "Start a commission",
  ctaSecondaryZh: "瀏覽作品",
  ctaSecondaryEn: "View works",
  howTitleZh: "訂製流程",
  howTitleEn: "How it works",
  howBodyZh: "只需三步：傳來貓咪照片、確認檔期與訂金，然後交給我慢慢製作。",
  howBodyEn:
    "Just three steps: send clear photos, confirm schedule and deposit, then leave the craft to me.",
  how1Zh: "上傳清晰原圖",
  how1En: "Upload clear originals",
  how2Zh: "確認月份與訂金",
  how2En: "Confirm month and deposit",
  how3Zh: "收到成品",
  how3En: "Receive your portrait",
  howLinkZh: "閱讀落單需知",
  howLinkEn: "Read the process",
  capacityQuoteZh: "為了把每一件做好，{makingTime}。想預留位置，可以先填寫表格。",
  capacityQuoteEn:
    "To make each piece well, {makingTime}. If you would like to reserve a spot, fill in the form.",
  capacityCtaZh: "前往訂製表格",
  capacityCtaEn: "Go to the commission form",
};

export async function getLiveHomeContent(): Promise<HomePageData> {
  let content = DEFAULT_HOME_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("home");
      if (fs.existsSync(file)) {
        content = { ...DEFAULT_HOME_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "home")).limit(1);
      if (row?.data) {
        content = { ...DEFAULT_HOME_DATA, ...JSON.parse(row.data) };
      }
    } catch {
      try {
        const file = getE2eFilePath("home");
        if (fs.existsSync(file)) {
          content = { ...DEFAULT_HOME_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
        }
      } catch {
        // ignore
      }
    }
  }

  return content;
}

export async function saveHomeContent(data: HomePageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.headlineZh.trim()) errors.push("Headline (Chinese) is required.");
  if (!data.headlineEn.trim()) errors.push("Headline (English) is required.");
  if (!data.ledeZh.trim()) errors.push("Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("Lede (English) is required.");
  if (!data.howTitleZh.trim()) errors.push("Process section title (Chinese) is required.");
  if (!data.howTitleEn.trim()) errors.push("Process section title (English) is required.");

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("home"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "home")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "home"));
      } else {
        await db.insert(pageContent).values({ id: "home", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("home"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/");
  revalidatePath("/en");
  revalidatePath("/admin/content/home");
  return { success: true };
}

// ==========================================
// 2. WORKS PAGE CONTENT
// ==========================================
export type WorksPageData = {
  titleZh: string;
  titleEn: string;
  ledeZh: string;
  ledeEn: string;
};

export const DEFAULT_WORKS_DATA: WorksPageData = {
  titleZh: "作品",
  titleEn: "Works",
  ledeZh:
    "每一件都是按主人提供的照片，由我親手一針一針戳出來的訂製肖像，完全獨一無二。",
  ledeEn:
    "Each piece is a custom portrait handmade from the owner's photos, one needle poke at a time — completely one-of-a-kind.",
};

export async function getLiveWorksContent(): Promise<WorksPageData> {
  let content = DEFAULT_WORKS_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("works");
      if (fs.existsSync(file)) {
        content = { ...DEFAULT_WORKS_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "works")).limit(1);
      if (row?.data) {
        content = { ...DEFAULT_WORKS_DATA, ...JSON.parse(row.data) };
      }
    } catch {
      try {
        const file = getE2eFilePath("works");
        if (fs.existsSync(file)) {
          content = { ...DEFAULT_WORKS_DATA, ...JSON.parse(fs.readFileSync(file, "utf-8")) };
        }
      } catch {
        // ignore
      }
    }
  }

  return content;
}

export async function saveWorksContent(data: WorksPageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.titleZh.trim()) errors.push("Title (Chinese) is required.");
  if (!data.titleEn.trim()) errors.push("Title (English) is required.");
  if (!data.ledeZh.trim()) errors.push("Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("Lede (English) is required.");

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

  if (e2eSkipDb()) {
    try {
      fs.writeFileSync(getE2eFilePath("works"), payload, "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(pageContent).where(eq(pageContent.id, "works")).limit(1);
      if (existing) {
        await db.update(pageContent).set({ data: payload, updatedAt: new Date() }).where(eq(pageContent.id, "works"));
      } else {
        await db.insert(pageContent).values({ id: "works", data: payload });
      }
    } catch {
      try {
        fs.writeFileSync(getE2eFilePath("works"), payload, "utf-8");
      } catch {
        // ignore
      }
    }
  }

  revalidatePath("/works");
  revalidatePath("/en/works");
  revalidatePath("/admin/content/works");
  return { success: true };
}

// ==========================================
// 3. ABOUT PAGE CONTENT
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
// 4. PROCESS PAGE CONTENT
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
  priceSectionTitleZh: string;
  priceSectionTitleEn: string;
  timingSectionTitleZh: string;
  timingSectionTitleEn: string;
  revisionsSectionTitleZh: string;
  revisionsSectionTitleEn: string;
  ctaTextZh: string;
  ctaTextEn: string;
  photos: [CraftPhoto, CraftPhoto, CraftPhoto];
};

export const DEFAULT_PROCESS_DATA: ProcessPageData = {
  titleZh: "製作過程",
  titleEn: "Process",
  ledeZh: "下單前想知道的都在這裏：價格、檔期、修改與交收。",
  ledeEn:
    "Everything you want to know before commissioning: price, timing, revisions, and delivery.",
  priceSectionTitleZh: "價格與內容",
  priceSectionTitleEn: "Price and inclusions",
  timingSectionTitleZh: "檔期",
  timingSectionTitleEn: "Timing",
  revisionsSectionTitleZh: "修改與交收",
  revisionsSectionTitleEn: "Revisions and handover",
  ctaTextZh: "預約訂製",
  ctaTextEn: "Start a commission",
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
// 5. FAQ PAGE CONTENT
// ==========================================
export type FaqQuestionItem = {
  id: string;
  qZh: string;
  qEn: string;
  aZh: string;
  aEn: string;
  visible: boolean;
  sortOrder: number;
};

export type FaqPageData = {
  titleZh: string;
  titleEn: string;
  ledeZh: string;
  ledeEn: string;
  items: FaqQuestionItem[];
};

export function getDefaultFaqItems(): FaqQuestionItem[] {
  return [
    {
      id: "core-1",
      qZh: "價錢多少？",
      qEn: "How much?",
      aZh: "常規 {price.regular}。早鳥首 {earlybird.quota} 位 {price.earlybird}（{earlybird.requirement}）。海外運費與匯款手續費另計。",
      aEn: "Regular {price.regular}. Early-bird {price.earlybird} for the first {earlybird.quota} clients ({earlybird.requirement}). Overseas shipping and remittance fees extra.",
      visible: true,
      sortOrder: 1,
    },
    {
      id: "core-2",
      qZh: "光環多大？",
      qEn: "Halo size?",
      aZh: "短毛約 {halo.size.short}；長毛約 {halo.size.long}。附畫架與護理蠟。",
      aEn: "Short-hair about {halo.size.short}; long-hair about {halo.size.long}. Stand and protective wax included.",
      visible: true,
      sortOrder: 2,
    },
    {
      id: "core-3",
      qZh: "要等多久？",
      qEn: "How long?",
      aZh: "{timing.making_time}。",
      aEn: "{timing.making_time}.",
      visible: true,
      sortOrder: 3,
    },
    {
      id: "core-4",
      qZh: "有甚麼暫時做不到？",
      qEn: "What cannot be accepted at this stage?",
      aZh: "{not_offered}，暫時未能接。這是為了確保每一件都有足夠時間做到最好。",
      aEn: "{not_offered}, and rush orders cannot be taken at this time. This ensures every piece has enough time to be made well.",
      visible: true,
      sortOrder: 4,
    },
    {
      id: "core-5",
      qZh: "點樣交收？",
      qEn: "Delivery?",
      aZh: "{delivery}",
      aEn: "{delivery}",
      visible: true,
      sortOrder: 5,
    },
    {
      id: "core-6",
      qZh: "完成後可以修改嗎？",
      qEn: "Can revisions be made upon completion?",
      aZh: "收到尾款後，可作最多{revisions.minor}次小修改。結構比例、更換貓咪、頭部方向或光環尺寸的改動，則不屬於小修改。",
      aEn: "Up to {revisions.minor} minor revisions are allowed after receiving the final balance. Structural proportions, switching cats, changing head orientation, or altering halo size do not count as minor revisions.",
      visible: true,
      sortOrder: 6,
    },
    {
      id: "core-7",
      qZh: "貓貓的相片要怎樣拍？",
      qEn: "How should I photograph my cat?",
      aZh: "相片愈清楚，作品愈似你隻貓。請按必要角度（8張）、加分相片及避免事項準備，上載時記得用原圖。",
      aEn: "The clearer your photos, the more the portrait will look like your cat. Please prepare your photos according to the essential angles, bonus photos, and things to avoid.",
      visible: true,
      sortOrder: 7,
    },
  ];
}

export const DEFAULT_FAQ_DATA: FaqPageData = {
  titleZh: "常見問題",
  titleEn: "FAQ",
  ledeZh: "關於價錢、尺寸、製作時間和交收，大家最常問的都在這裏。",
  ledeEn:
    "Short answers on price, sizes, lead time, revisions, and what is not offered.",
  items: getDefaultFaqItems(),
};

export async function getLiveFaqPageData(): Promise<FaqPageData> {
  let content = DEFAULT_FAQ_DATA;

  if (e2eSkipDb()) {
    try {
      const file = getE2eFilePath("faq");
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
        // Support both old array format and new FaqPageData object
        if (Array.isArray(parsed)) {
          content = { ...DEFAULT_FAQ_DATA, items: parsed };
        } else {
          content = { ...DEFAULT_FAQ_DATA, ...parsed };
        }
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [row] = await db.select().from(pageContent).where(eq(pageContent.id, "faq")).limit(1);
      if (row?.data) {
        const parsed = JSON.parse(row.data);
        if (Array.isArray(parsed)) {
          content = { ...DEFAULT_FAQ_DATA, items: parsed };
        } else {
          content = { ...DEFAULT_FAQ_DATA, ...parsed };
        }
      }
    } catch {
      try {
        const file = getE2eFilePath("faq");
        if (fs.existsSync(file)) {
          const parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
          if (Array.isArray(parsed)) {
            content = { ...DEFAULT_FAQ_DATA, items: parsed };
          } else {
            content = { ...DEFAULT_FAQ_DATA, ...parsed };
          }
        }
      } catch {
        // ignore
      }
    }
  }

  // Ensure default items if empty
  if (!content.items || content.items.length === 0) {
    content.items = getDefaultFaqItems();
  }

  content.items.sort((a, b) => a.sortOrder - b.sortOrder);
  return content;
}

export async function saveFaqPageData(data: FaqPageData): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];
  if (!data.titleZh.trim()) errors.push("FAQ Title (Chinese) is required.");
  if (!data.titleEn.trim()) errors.push("FAQ Title (English) is required.");
  if (!data.ledeZh.trim()) errors.push("FAQ Lede (Chinese) is required.");
  if (!data.ledeEn.trim()) errors.push("FAQ Lede (English) is required.");

  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    if (!item.qZh.trim()) errors.push(`Question #${i + 1} (Chinese) cannot be empty.`);
    if (!item.qEn.trim()) errors.push(`Question #${i + 1} (English) cannot be empty.`);
    if (!item.aZh.trim()) errors.push(`Answer #${i + 1} (Chinese) cannot be empty.`);
    if (!item.aEn.trim()) errors.push(`Answer #${i + 1} (English) cannot be empty.`);
  }

  if (errors.length > 0) return { success: false, errors };

  const payload = JSON.stringify(data);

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

// Backward compatibility alias for earlier custom FAQ tests
export async function getLiveCustomFaqs(): Promise<FaqQuestionItem[]> {
  const data = await getLiveFaqPageData();
  return data.items;
}

export async function saveCustomFaqs(items: FaqQuestionItem[]): Promise<{ success: boolean; errors?: string[] }> {
  const current = await getLiveFaqPageData();
  return saveFaqPageData({ ...current, items });
}

// ==========================================
// 6. HALO PAGE CONTENT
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
  body3Zh?: string;
  body3En?: string;
  ctaTextZh: string;
  ctaTextEn: string;
  bannerStorageKey: string | null;
  displayStorageKey: string | null;
};

export const DEFAULT_HALO_DATA: HaloPageData = {
  titleZh: "光環的用意",
  titleEn: "The halo",
  ledeZh: "為甚麼是光環？在古典畫作裏，光環只屬於最珍貴的存在。你的貓咪也一樣。",
  ledeEn:
    "Why a halo? In classical paintings, a halo belongs only to the most cherished beings. Your cat is no different.",
  body1Zh:
    "在古典名畫中，最珍貴、神聖的人物頭上，總有一道光環（Halo，又名 Nimbus）。這個元素最早可追溯至古希臘太陽神頭上的光芒冠，後來成為聖人與天使的標誌，象徵著他們身上散發的光芒。對昔日的畫家而言，畫上光環，是表達敬愛與珍視的最高方式。",
  body1En:
    "In classical paintings, the most precious and sacred figures are crowned with a halo (also called a nimbus). Its roots go back to the radiant crown of the ancient Greek sun god; it later became the mark of saints and angels, a sign of the light within them. For painters of the past, adding a halo was the highest way to show love and reverence.",
  body2Zh:
    "而在每位貓奴心中，貓咪同樣是無可取代的珍寶，就像小天使一樣，溫柔地陪伴著我們。",
  body2En:
    "To every cat lover, our cats are just as irreplaceable: little angels who keep us gentle company.",
  body3Zh:
    "因此，我決定沿用這份古典的儀式感，為每一隻貓咪戴上專屬光環。在手工打磨完成後，我還會為每道光環塗上一層博物館級的微晶保護蠟（Renaissance Wax），大幅減緩金屬氧化，讓這份溫潤的光澤能陪伴你更長久。",
  body3En:
    "So I chose to carry on this classical ritual and give every cat a halo of its own. After polishing each halo by hand, I finish it with a layer of museum-grade microcrystalline wax (Renaissance Wax), which greatly slows oxidation so its warm glow stays with you for longer.",
  ctaTextZh: "預約訂製",
  ctaTextEn: "Book a commission",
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
