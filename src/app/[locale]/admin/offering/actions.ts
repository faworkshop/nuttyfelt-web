"use server";

import { requireAdminPage } from "@/lib/admin/auth";
import { getLiveOfferingFacts, saveOfferingFacts } from "@/lib/admin/offering";
import type { CustomTokenItem, OfferingFacts } from "@/lib/offering";

export async function saveOfferingAction(facts: OfferingFacts) {
  await requireAdminPage();
  return await saveOfferingFacts(facts);
}

export async function addCustomTokenAction(token: CustomTokenItem) {
  await requireAdminPage();
  const current = await getLiveOfferingFacts();
  const updated: OfferingFacts = { ...current };

  const cleanKey = token.key.trim().replace(/^{|}$/g, "");
  if (!cleanKey) {
    return { success: false, errors: ["Token key cannot be empty."] };
  }

  const existingTokens = updated.customTokens
    ? { ...updated.customTokens }
    : {};
  existingTokens[cleanKey] = {
    key: cleanKey,
    labelZh: token.labelZh.trim() || cleanKey,
    labelEn: token.labelEn.trim() || cleanKey,
    valueZh: token.valueZh.trim(),
    valueEn: token.valueEn.trim(),
    pagesZh: token.pagesZh?.length ? token.pagesZh : ["自訂條款"],
    pagesEn: token.pagesEn?.length ? token.pagesEn : ["Custom term"],
  };

  updated.customTokens = existingTokens;
  return await saveOfferingFacts(updated);
}

export async function updateOfferingTokenFieldAction(
  tokenKey: string,
  valueZh: string,
  valueEn: string,
) {
  await requireAdminPage();
  const current = await getLiveOfferingFacts();
  const updated: OfferingFacts = { ...current };

  if (current.customTokens && current.customTokens[tokenKey]) {
    const custom = { ...current.customTokens };
    custom[tokenKey] = {
      ...custom[tokenKey],
      valueZh: valueZh.trim(),
      valueEn: valueEn.trim(),
    };
    updated.customTokens = custom;
    return await saveOfferingFacts(updated);
  }

  switch (tokenKey) {
    case "price.regular": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) updated.regularPrice = num;
      break;
    }
    case "price.earlybird": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) updated.earlyBirdPrice = num;
      break;
    }
    case "earlybird.quota": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) updated.earlyBirdLimit = num;
      break;
    }
    case "earlybird.requirement": {
      updated.earlyBirdRequirements = {
        "zh-Hant": valueZh.trim() || current.earlyBirdRequirements["zh-Hant"],
        zh: valueZh.trim() || current.earlyBirdRequirements["zh-Hant"],
        en: valueEn.trim() || current.earlyBirdRequirements.en,
      };
      break;
    }
    case "halo.size.short": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) {
        updated.haloCm = { ...updated.haloCm, shortHair: num };
      }
      break;
    }
    case "halo.size.long": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) {
        updated.haloCm = { ...updated.haloCm, longHair: num };
      }
      break;
    }
    case "timing.making_time": {
      updated.makingTime = {
        "zh-Hant": valueZh.trim() || current.makingTime["zh-Hant"],
        zh: valueZh.trim() || current.makingTime["zh-Hant"],
        en: valueEn.trim() || current.makingTime.en,
      };
      break;
    }
    case "timing.capacity": {
      updated.capacity = {
        "zh-Hant": valueZh.trim() || current.capacity["zh-Hant"],
        zh: valueZh.trim() || current.capacity["zh-Hant"],
        en: valueEn.trim() || current.capacity.en,
      };
      break;
    }
    case "timing.reply_aim": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) updated.replyAimDays = num;
      break;
    }
    case "deposit.percent": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0 && num <= 100) {
        updated.depositPercent = num;
      }
      break;
    }
    case "deposit.due_days": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num > 0) updated.depositDueDays = num;
      break;
    }
    case "revisions.minor": {
      const num = Number(valueZh || valueEn);
      if (Number.isFinite(num) && num >= 0) updated.minorRevisions = num;
      break;
    }
    case "delivery": {
      updated.delivery = {
        "zh-Hant": valueZh.trim() || current.delivery["zh-Hant"],
        zh: valueZh.trim() || current.delivery["zh-Hant"],
        en: valueEn.trim() || current.delivery.en,
      };
      break;
    }
    case "payment": {
      updated.payment = {
        "zh-Hant": valueZh.trim() || current.payment["zh-Hant"],
        zh: valueZh.trim() || current.payment["zh-Hant"],
        en: valueEn.trim() || current.payment.en,
      };
      break;
    }
    case "not_offered": {
      const parseItems = (str: string) => {
        if (!str.trim()) return [];
        return str
          .split(/[\n]/)
          .map((s) => s.trim())
          .filter(Boolean);
      };
      const zhList = parseItems(valueZh);
      const enList = parseItems(valueEn);
      updated.notOffered = {
        "zh-Hant": zhList.length > 0 ? zhList : [valueZh.trim()],
        zh: zhList.length > 0 ? zhList : [valueZh.trim()],
        en: enList.length > 0 ? enList : [valueEn.trim()],
      };
      break;
    }
    case "included": {
      const parseItems = (str: string) => {
        if (!str.trim()) return [];
        return str
          .split(/[\n]/)
          .map((s) => s.trim())
          .filter(Boolean);
      };
      const zhList = parseItems(valueZh);
      const enList = parseItems(valueEn);
      updated.included = {
        "zh-Hant": zhList.length > 0 ? zhList : [valueZh.trim()],
        zh: zhList.length > 0 ? zhList : [valueZh.trim()],
        en: enList.length > 0 ? enList : [valueEn.trim()],
      };
      break;
    }
    default:
      return { success: false, errors: [`Unknown token key: ${tokenKey}`] };
  }

  return await saveOfferingFacts(updated);
}
