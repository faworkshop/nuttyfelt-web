import {
  chineseNumber,
  englishNumber,
  formatPrice,
  type OfferingFacts,
} from "./offering";

export type TokenDefinition = {
  key: string;
  labelZh: string;
  labelEn: string;
  field: string;
  type: "number" | "text" | "list";
  pagesZh: string[];
  pagesEn: string[];
  resolve: (facts: OfferingFacts, locale: string) => string;
};

export const OFFERING_TOKENS: TokenDefinition[] = [
  {
    key: "price.regular",
    labelZh: "常規價格",
    labelEn: "Regular price",
    field: "regularPrice",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "搜尋資料", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "Schema.org", "/llms.txt"],
    resolve: (f) => formatPrice(f.regularPrice, f.currency),
  },
  {
    key: "price.earlybird",
    labelZh: "早鳥價格",
    labelEn: "Early-bird price",
    field: "earlyBirdPrice",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "搜尋資料", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "Schema.org", "/llms.txt"],
    resolve: (f) => formatPrice(f.earlyBirdPrice, f.currency),
  },
  {
    key: "earlybird.quota",
    labelZh: "早鳥名額",
    labelEn: "Early-bird limit",
    field: "earlyBirdLimit",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f) => String(f.earlyBirdLimit),
  },
  {
    key: "earlybird.requirement",
    labelZh: "早鳥條件",
    labelEn: "Early-bird requirements",
    field: "earlyBirdRequirements",
    type: "text",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en"
        ? f.earlyBirdRequirements.en
        : f.earlyBirdRequirements["zh-Hant"],
  },
  {
    key: "halo.size.short",
    labelZh: "短毛光環尺寸",
    labelEn: "Short-hair halo size",
    field: "haloCm.shortHair",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "訂製表格", "主頁", "作品", "/llms.txt"],
    pagesEn: [
      "Process",
      "FAQ",
      "Commission",
      "Home",
      "Works",
      "/llms.txt",
    ],
    resolve: (f) => `${f.haloCm.shortHair} cm`,
  },
  {
    key: "halo.size.long",
    labelZh: "長毛光環尺寸",
    labelEn: "Long-hair halo size",
    field: "haloCm.longHair",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "訂製表格", "主頁", "作品", "/llms.txt"],
    pagesEn: [
      "Process",
      "FAQ",
      "Commission",
      "Home",
      "Works",
      "/llms.txt",
    ],
    resolve: (f) => `${f.haloCm.longHair} cm`,
  },
  {
    key: "timing.making_time",
    labelZh: "製作時間",
    labelEn: "Making time",
    field: "makingTime",
    type: "text",
    pagesZh: ["落單需知", "常見問題", "主頁", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "Home", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en" ? f.makingTime.en : f.makingTime["zh-Hant"],
  },
  {
    key: "timing.capacity",
    labelZh: "每月產能",
    labelEn: "Monthly capacity",
    field: "capacity",
    type: "text",
    pagesZh: ["主頁", "/llms.txt"],
    pagesEn: ["Home", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en" ? f.capacity.en : f.capacity["zh-Hant"],
  },
  {
    key: "timing.reply_aim",
    labelZh: "回覆目標 (天)",
    labelEn: "Reply aim (days)",
    field: "replyAimDays",
    type: "number",
    pagesZh: ["落單需知", "/llms.txt"],
    pagesEn: ["Process", "/llms.txt"],
    resolve: (f) => String(f.replyAimDays),
  },
  {
    key: "deposit.percent",
    labelZh: "訂金比例",
    labelEn: "Deposit percentage",
    field: "depositPercent",
    type: "number",
    pagesZh: ["落單需知", "/llms.txt"],
    pagesEn: ["Process", "/llms.txt"],
    resolve: (f) => `${f.depositPercent}%`,
  },
  {
    key: "deposit.due_days",
    labelZh: "訂金期限 (天)",
    labelEn: "Deposit due (days)",
    field: "depositDueDays",
    type: "number",
    pagesZh: ["落單需知", "/llms.txt"],
    pagesEn: ["Process", "/llms.txt"],
    resolve: (f) => String(f.depositDueDays),
  },
  {
    key: "revisions.minor",
    labelZh: "小修改次數",
    labelEn: "Minor revisions limit",
    field: "minorRevisions",
    type: "number",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en"
        ? englishNumber(f.minorRevisions)
        : chineseNumber(f.minorRevisions),
  },
  {
    key: "delivery",
    labelZh: "交收條款",
    labelEn: "Delivery terms",
    field: "delivery",
    type: "text",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en" ? f.delivery.en : f.delivery["zh-Hant"],
  },
  {
    key: "payment",
    labelZh: "付款條款",
    labelEn: "Payment terms",
    field: "payment",
    type: "text",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en" ? f.payment.en : f.payment["zh-Hant"],
  },
  {
    key: "included",
    labelZh: "包含內容列表",
    labelEn: "Included items",
    field: "included",
    type: "list",
    pagesZh: ["落單需知", "/llms.txt"],
    pagesEn: ["Process", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en"
        ? f.included.en.join(", ")
        : f.included["zh-Hant"].join("、"),
  },
  {
    key: "not_offered",
    labelZh: "不接項目列表",
    labelEn: "Not offered items",
    field: "notOffered",
    type: "list",
    pagesZh: ["落單需知", "常見問題", "/llms.txt"],
    pagesEn: ["Process", "FAQ", "/llms.txt"],
    resolve: (f, loc) =>
      loc === "en"
        ? f.notOffered.en.join(", ")
        : f.notOffered["zh-Hant"].join("、"),
  },
];

export const TOKEN_MAP = new Map<string, TokenDefinition>(
  OFFERING_TOKENS.map((t) => [t.key, t]),
);

/**
 * Returns all tokens including custom tokens from offering facts.
 */
export function getAllTokens(facts?: OfferingFacts): TokenDefinition[] {
  const list = [...OFFERING_TOKENS];
  if (facts?.customTokens) {
    for (const [k, ct] of Object.entries(facts.customTokens)) {
      list.push({
        key: ct.key || k,
        labelZh: ct.labelZh || k,
        labelEn: ct.labelEn || k,
        field: `customTokens.${k}`,
        type: "text",
        pagesZh: ct.pagesZh || ["自訂條款"],
        pagesEn: ct.pagesEn || ["Custom term"],
        resolve: (_f, loc) => (loc === "en" ? ct.valueEn : ct.valueZh),
      });
    }
  }
  return list;
}

/**
 * Replaces any {token.key} in the text with its current resolved value from OfferingFacts.
 */
export function resolveOfferingTokens(
  text: string,
  facts: OfferingFacts,
  locale: string = "zh-Hant",
): string {
  if (!text) return "";

  let result = text;

  // Support legacy {makingTime}
  const makingTimeVal =
    locale === "en"
      ? facts.makingTime.en.toLowerCase()
      : facts.makingTime["zh-Hant"];
  result = result.replaceAll("{makingTime}", makingTimeVal);

  const allTokens = getAllTokens(facts);
  for (const token of allTokens) {
    const val = token.resolve(facts, locale);
    result = result.replaceAll(`{${token.key}}`, val);
  }

  return result;
}

/**
 * Finds all tokens used in a string.
 */
export function extractUsedTokens(
  text: string,
  facts?: OfferingFacts,
): TokenDefinition[] {
  if (!text) return [];
  const all = getAllTokens(facts);
  const found: TokenDefinition[] = [];
  for (const token of all) {
    if (text.includes(`{${token.key}}`)) {
      found.push(token);
    }
  }
  return found;
}
