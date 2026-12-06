import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { offeringSettings } from "@/db/schema";
import { e2eAdminBypassEnabled } from "@/lib/admin/auth";
import { OFFERING_FACTS, type OfferingFacts } from "@/lib/offering";

/** Playwright CI / local test without live Neon. */
function e2eSkipDb() {
  return e2eAdminBypassEnabled() && !process.env.DATABASE_URL;
}

const E2E_TEMP_FILE = path.join(
  process.cwd(),
  ".next",
  "e2e-offering-facts.json",
);

let inMemoryE2eFacts: OfferingFacts | null = null;

export function parseOfferingFacts(raw: unknown): OfferingFacts {
  if (!raw || typeof raw !== "object") {
    return OFFERING_FACTS;
  }

  const obj = raw as Record<string, unknown>;

  const getBilingualString = (
    key: string,
    fallback: { "zh-Hant": string; en: string },
  ) => {
    const val = obj[key] as Record<string, unknown> | undefined;
    const zh =
      typeof val?.["zh-Hant"] === "string"
        ? val["zh-Hant"].trim()
        : typeof val?.zh === "string"
          ? (val.zh as string).trim()
          : fallback["zh-Hant"];
    const en = typeof val?.en === "string" ? val.en.trim() : fallback.en;
    return {
      "zh-Hant": zh || fallback["zh-Hant"],
      zh: zh || fallback["zh-Hant"],
      en: en || fallback.en,
    };
  };

  const getBilingualList = (
    key: string,
    fallback: { "zh-Hant": readonly string[]; en: readonly string[] },
  ) => {
    const val = obj[key] as Record<string, unknown> | undefined;
    const parseList = (arr: unknown, fb: readonly string[]) => {
      if (Array.isArray(arr)) {
        const filtered = arr
          .map((item) => (typeof item === "string" ? item.trim() : ""))
          .filter(Boolean);
        return filtered.length > 0 ? filtered : [...fb];
      }
      return [...fb];
    };

    const zhList = parseList(val?.["zh-Hant"] ?? val?.zh, fallback["zh-Hant"]);
    const enList = parseList(val?.en, fallback.en);
    return { "zh-Hant": zhList, zh: zhList, en: enList };
  };

  const halo = obj.haloCm as Record<string, unknown> | undefined;
  const shortHair = Number(halo?.shortHair) || OFFERING_FACTS.haloCm.shortHair;
  const longHair = Number(halo?.longHair) || OFFERING_FACTS.haloCm.longHair;

  return {
    currency:
      typeof obj.currency === "string" && obj.currency.trim()
        ? obj.currency.trim().toUpperCase()
        : OFFERING_FACTS.currency,
    regularPrice: Number(obj.regularPrice) || OFFERING_FACTS.regularPrice,
    earlyBirdPrice: Number(obj.earlyBirdPrice) || OFFERING_FACTS.earlyBirdPrice,
    earlyBirdLimit: Number(obj.earlyBirdLimit) || OFFERING_FACTS.earlyBirdLimit,
    earlyBirdRequirements: getBilingualString(
      "earlyBirdRequirements",
      OFFERING_FACTS.earlyBirdRequirements,
    ),
    haloCm: {
      shortHair,
      longHair,
    },
    included: getBilingualList("included", OFFERING_FACTS.included),
    notOffered: getBilingualList("notOffered", OFFERING_FACTS.notOffered),
    makingTime: getBilingualString("makingTime", OFFERING_FACTS.makingTime),
    capacity: getBilingualString("capacity", OFFERING_FACTS.capacity),
    replyAimDays: Number(obj.replyAimDays) || OFFERING_FACTS.replyAimDays,
    depositPercent: Number(obj.depositPercent) || OFFERING_FACTS.depositPercent,
    depositDueDays: Number(obj.depositDueDays) || OFFERING_FACTS.depositDueDays,
    minorRevisions: Number(obj.minorRevisions) || OFFERING_FACTS.minorRevisions,
    delivery: getBilingualString("delivery", OFFERING_FACTS.delivery),
    payment: getBilingualString("payment", OFFERING_FACTS.payment),
    customTokens:
      obj.customTokens && typeof obj.customTokens === "object"
        ? (obj.customTokens as Record<string, import("@/lib/offering").CustomTokenItem>)
        : undefined,
  };
}

export function validateOfferingFacts(facts: unknown): {
  valid: boolean;
  errors: string[];
  data: OfferingFacts;
} {
  const errors: string[] = [];
  const parsed = parseOfferingFacts(facts);

  if (parsed.regularPrice <= 0) {
    errors.push("Regular price must be greater than zero.");
  }
  if (parsed.earlyBirdPrice <= 0) {
    errors.push("Early-bird price must be greater than zero.");
  }
  if (parsed.earlyBirdPrice > parsed.regularPrice) {
    errors.push("Early-bird price cannot be higher than regular price.");
  }
  if (parsed.earlyBirdLimit <= 0) {
    errors.push("Early-bird limit must be at least 1.");
  }
  if (parsed.haloCm.shortHair <= 0 || parsed.haloCm.longHair <= 0) {
    errors.push("Halo sizes must be positive numbers.");
  }

  // Wording validation: both Chinese and English must be filled
  const checkBilingual = (
    label: string,
    val: { "zh-Hant": string; en: string },
  ) => {
    if (!val["zh-Hant"]?.trim()) {
      errors.push(`${label} (Chinese) cannot be empty.`);
    }
    if (!val.en?.trim()) {
      errors.push(`${label} (English) cannot be empty.`);
    }
  };

  const checkBilingualList = (
    label: string,
    val: { "zh-Hant": readonly string[]; en: readonly string[] },
  ) => {
    if (!val["zh-Hant"] || val["zh-Hant"].length === 0) {
      errors.push(`${label} (Chinese) must have at least one item.`);
    }
    if (!val.en || val.en.length === 0) {
      errors.push(`${label} (English) must have at least one item.`);
    }
  };

  checkBilingual("Early-bird requirements", parsed.earlyBirdRequirements);
  checkBilingualList("Included items", parsed.included);
  checkBilingualList("Not offered items", parsed.notOffered);
  checkBilingual("Making time", parsed.makingTime);
  checkBilingual("Capacity", parsed.capacity);
  checkBilingual("Delivery terms", parsed.delivery);
  checkBilingual("Payment terms", parsed.payment);

  return {
    valid: errors.length === 0,
    errors,
    data: parsed,
  };
}

/**
 * Retrieves the live offering facts from the database, falling back
 * to in-memory/file E2E overrides or the static default facts.
 */
export async function getLiveOfferingFacts(): Promise<OfferingFacts> {
  if (e2eSkipDb()) {
    try {
      if (fs.existsSync(E2E_TEMP_FILE)) {
        const fileContent = fs.readFileSync(E2E_TEMP_FILE, "utf-8");
        return parseOfferingFacts(JSON.parse(fileContent));
      }
    } catch {
      // ignore
    }
    return inMemoryE2eFacts ?? OFFERING_FACTS;
  }

  try {
    const db = getDb();
    const [row] = await db.select().from(offeringSettings).limit(1);
    if (!row?.data) {
      return OFFERING_FACTS;
    }
    const parsed = JSON.parse(row.data);
    return parseOfferingFacts(parsed);
  } catch {
    try {
      if (fs.existsSync(E2E_TEMP_FILE)) {
        const fileContent = fs.readFileSync(E2E_TEMP_FILE, "utf-8");
        return parseOfferingFacts(JSON.parse(fileContent));
      }
    } catch {
      // ignore
    }
    return inMemoryE2eFacts ?? OFFERING_FACTS;
  }
}

/**
 * Updates the singleton offering facts row in the database and clears the
 * cache for public pages and /llms.txt.
 */
export async function saveOfferingFacts(
  facts: OfferingFacts,
): Promise<{ success: boolean; errors?: string[]; facts?: OfferingFacts }> {
  const validation = validateOfferingFacts(facts);
  if (!validation.valid) {
    return { success: false, errors: validation.errors };
  }

  const payload = validation.data;

  if (e2eSkipDb()) {
    inMemoryE2eFacts = payload;
    try {
      fs.writeFileSync(E2E_TEMP_FILE, JSON.stringify(payload), "utf-8");
    } catch {
      // ignore
    }
  } else {
    try {
      const db = getDb();
      const [existing] = await db.select().from(offeringSettings).limit(1);
      const dataStr = JSON.stringify(payload);

      if (existing) {
        await db
          .update(offeringSettings)
          .set({
            data: dataStr,
            updatedAt: new Date(),
          })
          .where(eq(offeringSettings.id, existing.id));
      } else {
        await db.insert(offeringSettings).values({
          data: dataStr,
        });
      }
    } catch {
      inMemoryE2eFacts = payload;
      try {
        fs.writeFileSync(E2E_TEMP_FILE, JSON.stringify(payload), "utf-8");
      } catch {
        // ignore
      }
    }
  }

  // Clear cached public pages and generated /llms.txt
  revalidatePath("/llms.txt");
  revalidatePath("/process");
  revalidatePath("/en/process");
  revalidatePath("/faq");
  revalidatePath("/en/faq");
  revalidatePath("/");
  revalidatePath("/en");
  revalidatePath("/commission");
  revalidatePath("/en/commission");
  revalidatePath("/works");
  revalidatePath("/en/works");
  revalidatePath("/admin/offering");

  return { success: true, facts: payload };
}
