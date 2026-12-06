import { SITE_EMAIL, SOCIAL } from "./site";

export type OfferingLanguageMap<T> = {
  "zh-Hant": T;
  zh: T;
  en: T;
};

export type CustomTokenItem = {
  key: string;
  labelZh: string;
  labelEn: string;
  valueZh: string;
  valueEn: string;
  pagesZh?: string[];
  pagesEn?: string[];
};

export type OfferingFacts = {
  currency: string;
  regularPrice: number;
  earlyBirdPrice: number;
  earlyBirdLimit: number;
  earlyBirdRequirements: OfferingLanguageMap<string>;
  haloCm: {
    shortHair: number;
    longHair: number;
  };
  included: OfferingLanguageMap<readonly string[]>;
  notOffered: OfferingLanguageMap<readonly string[]>;
  makingTime: OfferingLanguageMap<string>;
  capacity: OfferingLanguageMap<string>;
  replyAimDays: number;
  depositPercent: number;
  depositDueDays: number;
  minorRevisions: number;
  delivery: OfferingLanguageMap<string>;
  payment: OfferingLanguageMap<string>;
  customTokens?: Record<string, CustomTokenItem>;
};

export const OFFERING_FACTS: OfferingFacts = {
  currency: "HKD",
  regularPrice: 4200,
  earlyBirdPrice: 3570,
  earlyBirdLimit: 3,
  earlyBirdRequirements: {
    "zh-Hant": "需同意 IG 發文及文字評價",
    zh: "需同意 IG 發文及文字評價",
    en: "Instagram post and a written testimonial",
  },
  haloCm: {
    shortHair: 13,
    longHair: 15,
  },
  included: {
    "zh-Hant": ["擬真半身", "金屬光環板", "畫架", "一張黑白手繪貓肖像", "護理蠟"],
    zh: ["擬真半身", "金屬光環板", "畫架", "一張黑白手繪貓肖像", "護理蠟"],
    en: [
      "realistic half-bust",
      "metal halo plate",
      "easel stand",
      "one B&W hand-drawn cat portrait",
      "protective wax",
    ],
  },
  notOffered: {
    "zh-Hant": ["張口或特殊表情", "頸圈或配件", "加急訂單"],
    zh: ["張口或特殊表情", "頸圈或配件", "加急訂單"],
    en: [
      "open-mouth or special expressions",
      "collars or accessories",
      "rush orders",
    ],
  },
  makingTime: {
    "zh-Hant": "每件作品預計需要一個月的製作時間",
    zh: "每件作品預計需要一個月的製作時間",
    en: "Each piece is expected to take about one month to make",
  },
  capacity: {
    "zh-Hant": "約每月接受一件訂製",
    zh: "約每月接受一件訂製",
    en: "About one commission per month",
  },
  replyAimDays: 3,
  depositPercent: 50,
  depositDueDays: 3,
  minorRevisions: 2,
  delivery: {
    "zh-Hant": "香港：順豐到付，或南港島線站面交。海外：實報運費，關稅自付。",
    zh: "香港：順豐到付，或南港島線站面交。海外：實報運費，關稅自付。",
    en: "Hong Kong: SF Express freight collect, or in-person at a South Island Line MTR station. Overseas: actual shipping; duties paid by the client.",
  },
  payment: {
    "zh-Hant": "確認後在站外付款：香港 FPS／PayMe，海外 PayPal。",
    zh: "確認後在站外付款：香港 FPS／PayMe，海外 PayPal。",
    en: "Payment stays off-site after confirmation: FPS / PayMe (Hong Kong), PayPal (overseas).",
  },
} as const;

export function formatPrice(
  price: number,
  currency: string = OFFERING_FACTS.currency,
): string {
  const formatted = price.toLocaleString("en-US");
  if (currency === "HKD") {
    return `HK$${formatted}`;
  }
  return `${currency} $${formatted}`;
}

export function chineseNumber(num: number): string {
  switch (num) {
    case 1:
      return "一";
    case 2:
      return "兩";
    case 3:
      return "三";
    default:
      return String(num);
  }
}

export function englishNumber(num: number): string {
  switch (num) {
    case 1:
      return "one";
    case 2:
      return "two";
    case 3:
      return "three";
    default:
      return String(num);
  }
}

export function generateLlmsTxt(facts: OfferingFacts = OFFERING_FACTS): string {
  const regularPriceStr = formatPrice(facts.regularPrice, facts.currency);
  const earlyBirdPriceStr = formatPrice(facts.earlyBirdPrice, facts.currency);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nuttyfelt.com";

  return `# nuttyfelt

> Hong Kong studio making handmade realistic needle-felted cat half-bust portraits on a brass/gold halo with an easel stand.

Site: ${siteUrl}
Languages: Traditional Chinese (Hong Kong wording) at / ; English at /en
Contact: ${SITE_EMAIL}
Social:
- Instagram: ${SOCIAL.instagram}
- Threads: ${SOCIAL.threads}

## Offering

- Custom commission only — not stock products on a shelf
- Regular price: ${regularPriceStr} (short- or long-hair; complex coloring not charged extra)
- Early-bird: ${earlyBirdPriceStr} for the first ${facts.earlyBirdLimit} clients (${facts.earlyBirdRequirements.en} required)
- Halo size: short-hair about ${facts.haloCm.shortHair} cm; long-hair about ${facts.haloCm.longHair} cm
- Included: ${facts.included.en.join(", ")}
- Capacity: ${facts.capacity.en.toLowerCase()}; ${facts.makingTime.en.toLowerCase()}
- Reply aim: within ${facts.replyAimDays} days on photo sufficiency and scheduled month

## Not offered

${facts.notOffered.en.map((item) => `- ${item.charAt(0).toUpperCase() + item.slice(1)}`).join("\n")}

## Process summary

1. Client submits the commission form with reference photos (no Google sign-in)
2. Artist confirms photos and month; ${facts.depositPercent}% deposit due within ${facts.depositDueDays} days of confirmation
3. Handmade work; multi-angle review photos/video; balance due; up to ${facts.minorRevisions} minor revisions
4. Handover: ${facts.delivery.en}

${facts.payment.en}

Canonical terms: ${siteUrl}/process (EN: ${siteUrl}/en/process)

## Public pages

- ${siteUrl}/ — Home
- ${siteUrl}/works — Selected finished works
- ${siteUrl}/halo — Halo presentation details
- ${siteUrl}/process — Full process / terms
- ${siteUrl}/about — Studio
- ${siteUrl}/faq — FAQ
- ${siteUrl}/commission — Commission request form

English mirrors: prefix paths with /en (e.g. ${siteUrl}/en/process).

## Privacy

- Cat living-status and private contact details are never published
- Client reference photos are private; not used on marketing pages
- Publicity consent (tag / do not tag) is required to accept an order
`;
}
