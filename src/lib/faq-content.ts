import {
  OFFERING_FACTS,
  chineseNumber,
  englishNumber,
  formatPrice,
} from "./offering";

export type FaqItem = { q: string; a: string };

export function createFaqs(facts = OFFERING_FACTS) {
  const regularPrice = formatPrice(facts.regularPrice, facts.currency);
  const earlyBirdPrice = formatPrice(facts.earlyBirdPrice, facts.currency);

  return {
    "zh-Hant": [
      {
        q: "價錢多少？",
        a: `常規 ${regularPrice}。早鳥首 ${facts.earlyBirdLimit} 位 ${earlyBirdPrice}（${facts.earlyBirdRequirements["zh-Hant"]}）。海外運費與匯款手續費另計。`,
      },
      {
        q: "光環多大？",
        a: `短毛約 ${facts.haloCm.shortHair} cm；長毛約 ${facts.haloCm.longHair} cm。附畫架與護理蠟。`,
      },
      {
        q: "要等多久？",
        a: `${facts.makingTime["zh-Hant"]}。`,
      },
      {
        q: "有甚麼暫時做不到？",
        a: `${facts.notOffered["zh-Hant"].join("、")}，暫時未能接。這是為了確保每一件都有足夠時間做到最好。`,
      },
      {
        q: "點樣交收？",
        a: facts.delivery["zh-Hant"],
      },
      {
        q: "完成後可以修改嗎？",
        a: `收到尾款後，可作最多${chineseNumber(facts.minorRevisions)}次小修改。結構比例、更換貓咪、頭部方向或光環尺寸的改動，則不屬於小修改。`,
      },
    ],
    en: [
      {
        q: "How much?",
        a: `Regular ${regularPrice}. Early-bird ${earlyBirdPrice} for the first ${facts.earlyBirdLimit} clients (${facts.earlyBirdRequirements.en}). Overseas shipping and remittance fees extra.`,
      },
      {
        q: "Halo size?",
        a: `Short-hair about ${facts.haloCm.shortHair} cm; long-hair about ${facts.haloCm.longHair} cm. Stand and protective wax included.`,
      },
      {
        q: "How long?",
        a: `${facts.makingTime.en}.`,
      },
      {
        q: "What cannot be accepted at this stage?",
        a: `${facts.notOffered.en.slice(0, -1).join(", ")}, and ${facts.notOffered.en[facts.notOffered.en.length - 1]} cannot be taken at this time. This ensures every piece has enough time to be made well.`,
      },
      {
        q: "Delivery?",
        a: facts.delivery.en,
      },
      {
        q: "Can revisions be made upon completion?",
        a: `Up to ${englishNumber(facts.minorRevisions)} minor revisions are allowed after receiving the final balance. Structural proportions, switching cats, changing head orientation, or altering halo size do not count as minor revisions.`,
      },
    ],
  };
}

export function createMergedFaqs(
  facts = OFFERING_FACTS,
  customItems: {
    qZh: string;
    qEn: string;
    aZh: string;
    aEn: string;
    visible: boolean;
  }[] = [],
): { "zh-Hant": FaqItem[]; en: FaqItem[] } {
  const base = createFaqs(facts);
  const activeCustom = customItems.filter((it) => it.visible);

  return {
    "zh-Hant": [
      ...base["zh-Hant"],
      ...activeCustom.map((it) => ({ q: it.qZh, a: it.aZh })),
    ],
    en: [
      ...base.en,
      ...activeCustom.map((it) => ({ q: it.qEn, a: it.aEn })),
    ],
  };
}

export const faqs = createFaqs();

export type FaqLocale = keyof typeof faqs;
