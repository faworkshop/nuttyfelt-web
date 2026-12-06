"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveOfferingAction } from "@/app/[locale]/admin/offering/actions";
import type { OfferingFacts } from "@/lib/offering";
import { OfferingTokensTable } from "./OfferingTokensTable";

type Props = {
  initialFacts: OfferingFacts;
};

export function OfferingEditorForm({ initialFacts }: Props) {
  const t = useTranslations("admin.offering");
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [includedZh, setIncludedZh] = useState(
    initialFacts.included["zh-Hant"].join("\n"),
  );
  const [includedEn, setIncludedEn] = useState(
    initialFacts.included.en.join("\n"),
  );
  const [notOfferedZh, setNotOfferedZh] = useState(
    initialFacts.notOffered["zh-Hant"].join("\n"),
  );
  const [notOfferedEn, setNotOfferedEn] = useState(
    initialFacts.notOffered.en.join("\n"),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPriceConfirm, setShowPriceConfirm] = useState(false);

  const priceChanged =
    facts.regularPrice !== initialFacts.regularPrice ||
    facts.earlyBirdPrice !== initialFacts.earlyBirdPrice;

  function parseList(text: string) {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }

  function validateBilingual(): string | null {
    if (!facts.currency.trim()) return t("errCurrency");
    if (facts.regularPrice <= 0) return t("errRegularPrice");
    if (facts.earlyBirdPrice <= 0) return t("errEarlyBirdPrice");
    if (facts.earlyBirdPrice > facts.regularPrice) {
      return t("errPriceExceed");
    }
    if (facts.haloCm.shortHair <= 0 || facts.haloCm.longHair <= 0) {
      return t("errHaloSize");
    }

    if (
      !facts.earlyBirdRequirements["zh-Hant"].trim() ||
      !facts.earlyBirdRequirements.en.trim()
    ) {
      return t("errEarlyBirdReq");
    }

    const incZh = parseList(includedZh);
    const incEn = parseList(includedEn);
    if (incZh.length === 0 || incEn.length === 0) {
      return t("errIncluded");
    }

    const notZh = parseList(notOfferedZh);
    const notEn = parseList(notOfferedEn);
    if (notZh.length === 0 || notEn.length === 0) {
      return t("errNotOffered");
    }

    if (!facts.makingTime["zh-Hant"].trim() || !facts.makingTime.en.trim()) {
      return t("errMakingTime");
    }
    if (!facts.capacity["zh-Hant"].trim() || !facts.capacity.en.trim()) {
      return t("errCapacity");
    }
    if (!facts.delivery["zh-Hant"].trim() || !facts.delivery.en.trim()) {
      return t("errDelivery");
    }
    if (!facts.payment["zh-Hant"].trim() || !facts.payment.en.trim()) {
      return t("errPayment");
    }

    return null;
  }

  async function performSave() {
    setShowPriceConfirm(false);
    setError(null);
    setSuccess(false);

    const validationErr = validateBilingual();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSaving(true);
    try {
      const payload: OfferingFacts = {
        ...facts,
        included: {
          "zh-Hant": parseList(includedZh),
          zh: parseList(includedZh),
          en: parseList(includedEn),
        },
        notOffered: {
          "zh-Hant": parseList(notOfferedZh),
          zh: parseList(notOfferedZh),
          en: parseList(notOfferedEn),
        },
      };

      const res = await saveOfferingAction(payload);
      if (!res.success) {
        setError(res.errors?.join(" ") || "Failed to save offering facts.");
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleSaveClick(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const validationErr = validateBilingual();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (priceChanged) {
      setShowPriceConfirm(true);
    } else {
      void performSave();
    }
  }

  return (
    <form className="space-y-8" noValidate onSubmit={handleSaveClick}>
      {error && (
        <div className="rounded-md border border-danger/40 bg-danger/10 p-4 font-ui text-sm text-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md border border-brass/50 bg-brass/10 p-4 font-ui text-sm text-ink">
          {t("savedSuccess")}
        </div>
      )}

      {/* Price Confirmation Modal */}
      {showPriceConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-md border border-line bg-paper p-6 shadow-lg">
            <h2 className="font-display text-xl text-ink">
              {t("confirmModalTitle")}
            </h2>
            <p className="mt-3 font-ui text-sm text-ink-muted">
              {t("confirmModalDesc")}
            </p>
            <div className="mt-4 space-y-2 rounded-md bg-mist/40 p-3 font-ui text-sm">
              {facts.regularPrice !== initialFacts.regularPrice && (
                <p>
                  <span className="text-ink-muted">
                    {t("regularPrice")}:{" "}
                  </span>
                  <span className="line-through">
                    HK${initialFacts.regularPrice}
                  </span>{" "}
                  → <strong className="text-ink">HK${facts.regularPrice}</strong>
                </p>
              )}
              {facts.earlyBirdPrice !== initialFacts.earlyBirdPrice && (
                <p>
                  <span className="text-ink-muted">
                    {t("earlyBirdPrice")}:{" "}
                  </span>
                  <span className="line-through">
                    HK${initialFacts.earlyBirdPrice}
                  </span>{" "}
                  →{" "}
                  <strong className="text-ink">
                    HK${facts.earlyBirdPrice}
                  </strong>
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-3 font-ui text-sm">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowPriceConfirm(false)}
              >
                {t("confirmModalCancel")}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => void performSave()}
              >
                {t("confirmModalConfirm")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Master Token Values Table */}
      <OfferingTokensTable
        initialFacts={facts}
        onFactsUpdated={(updated) => {
          setFacts(updated);
          setIncludedZh(updated.included["zh-Hant"].join("\n"));
          setIncludedEn(updated.included.en.join("\n"));
          setNotOfferedZh(updated.notOffered["zh-Hant"].join("\n"));
          setNotOfferedEn(updated.notOffered.en.join("\n"));
        }}
      />

      <div className="border-t border-line/80 pt-6">
        <h3 className="font-display text-lg text-ink">
          詳細欄位設定 (Detailed form)
        </h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          在此亦可直接編輯或批量儲存所有欄位。
        </p>
      </div>

      {/* 1. Price & Early Bird */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">
          {t("pricingSection")}
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("pricingDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="currency">{t("currency")}</label>
            <input
              id="currency"
              type="text"
              value={facts.currency}
              onChange={(e) =>
                setFacts({ ...facts, currency: e.target.value.toUpperCase() })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="regularPrice">{t("regularPrice")}</label>
            <input
              id="regularPrice"
              type="number"
              value={facts.regularPrice}
              onChange={(e) =>
                setFacts({ ...facts, regularPrice: Number(e.target.value) })
              }
              required
              min={1}
            />
          </div>
          <div className="field">
            <label htmlFor="earlyBirdPrice">{t("earlyBirdPrice")}</label>
            <input
              id="earlyBirdPrice"
              type="number"
              value={facts.earlyBirdPrice}
              onChange={(e) =>
                setFacts({ ...facts, earlyBirdPrice: Number(e.target.value) })
              }
              required
              min={1}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="earlyBirdLimit">{t("earlyBirdLimit")}</label>
            <input
              id="earlyBirdLimit"
              type="number"
              value={facts.earlyBirdLimit}
              onChange={(e) =>
                setFacts({ ...facts, earlyBirdLimit: Number(e.target.value) })
              }
              required
              min={1}
            />
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="earlyBirdRequirementsZh">
              {t("earlyBirdRequirementsZh")}
            </label>
            <input
              id="earlyBirdRequirementsZh"
              type="text"
              value={facts.earlyBirdRequirements["zh-Hant"]}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  earlyBirdRequirements: {
                    ...facts.earlyBirdRequirements,
                    "zh-Hant": e.target.value,
                    zh: e.target.value,
                  },
                })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 field">
          <label htmlFor="earlyBirdRequirementsEn">
            {t("earlyBirdRequirementsEn")}
          </label>
          <input
            id="earlyBirdRequirementsEn"
            type="text"
            value={facts.earlyBirdRequirements.en}
            onChange={(e) =>
              setFacts({
                ...facts,
                earlyBirdRequirements: {
                  ...facts.earlyBirdRequirements,
                  en: e.target.value,
                },
              })
            }
            required
          />
        </div>
      </section>

      {/* 2. Halo Sizes */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">{t("haloSection")}</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("haloDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="shortHairCm">{t("shortHairCm")}</label>
            <input
              id="shortHairCm"
              type="number"
              value={facts.haloCm.shortHair}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  haloCm: { ...facts.haloCm, shortHair: Number(e.target.value) },
                })
              }
              required
              min={1}
            />
          </div>
          <div className="field">
            <label htmlFor="longHairCm">{t("longHairCm")}</label>
            <input
              id="longHairCm"
              type="number"
              value={facts.haloCm.longHair}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  haloCm: { ...facts.haloCm, longHair: Number(e.target.value) },
                })
              }
              required
              min={1}
            />
          </div>
        </div>
      </section>

      {/* 3. Inclusions */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">{t("includedSection")}</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("includedDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="includedZh">{t("includedZh")}</label>
            <textarea
              id="includedZh"
              rows={5}
              value={includedZh}
              onChange={(e) => setIncludedZh(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="includedEn">{t("includedEn")}</label>
            <textarea
              id="includedEn"
              rows={5}
              value={includedEn}
              onChange={(e) => setIncludedEn(e.target.value)}
              required
            />
          </div>
        </div>
      </section>

      {/* 4. Not Offered */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">{t("notOfferedSection")}</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("notOfferedDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="notOfferedZh">{t("notOfferedZh")}</label>
            <textarea
              id="notOfferedZh"
              rows={4}
              value={notOfferedZh}
              onChange={(e) => setNotOfferedZh(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="notOfferedEn">{t("notOfferedEn")}</label>
            <textarea
              id="notOfferedEn"
              rows={4}
              value={notOfferedEn}
              onChange={(e) => setNotOfferedEn(e.target.value)}
              required
            />
          </div>
        </div>
      </section>

      {/* 5. Timing & Capacity */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">
          {t("timingSection")}
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("timingDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="makingTimeZh">{t("makingTimeZh")}</label>
            <input
              id="makingTimeZh"
              type="text"
              value={facts.makingTime["zh-Hant"]}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  makingTime: {
                    ...facts.makingTime,
                    "zh-Hant": e.target.value,
                    zh: e.target.value,
                  },
                })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="makingTimeEn">{t("makingTimeEn")}</label>
            <input
              id="makingTimeEn"
              type="text"
              value={facts.makingTime.en}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  makingTime: { ...facts.makingTime, en: e.target.value },
                })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="capacityZh">{t("capacityZh")}</label>
            <input
              id="capacityZh"
              type="text"
              value={facts.capacity["zh-Hant"]}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  capacity: {
                    ...facts.capacity,
                    "zh-Hant": e.target.value,
                    zh: e.target.value,
                  },
                })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="capacityEn">{t("capacityEn")}</label>
            <input
              id="capacityEn"
              type="text"
              value={facts.capacity.en}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  capacity: { ...facts.capacity, en: e.target.value },
                })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="replyAimDays">{t("replyAimDays")}</label>
            <input
              id="replyAimDays"
              type="number"
              value={facts.replyAimDays}
              onChange={(e) =>
                setFacts({ ...facts, replyAimDays: Number(e.target.value) })
              }
              required
              min={1}
            />
          </div>
        </div>
      </section>

      {/* 6. Deposit & Revisions */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">
          {t("depositSection")}
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("depositDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="depositPercent">{t("depositPercent")}</label>
            <input
              id="depositPercent"
              type="number"
              value={facts.depositPercent}
              onChange={(e) =>
                setFacts({ ...facts, depositPercent: Number(e.target.value) })
              }
              required
              min={1}
              max={100}
            />
          </div>
          <div className="field">
            <label htmlFor="depositDueDays">{t("depositDueDays")}</label>
            <input
              id="depositDueDays"
              type="number"
              value={facts.depositDueDays}
              onChange={(e) =>
                setFacts({ ...facts, depositDueDays: Number(e.target.value) })
              }
              required
              min={1}
            />
          </div>
          <div className="field">
            <label htmlFor="minorRevisions">{t("minorRevisions")}</label>
            <input
              id="minorRevisions"
              type="number"
              value={facts.minorRevisions}
              onChange={(e) =>
                setFacts({ ...facts, minorRevisions: Number(e.target.value) })
              }
              required
              min={0}
            />
          </div>
        </div>
      </section>

      {/* 7. Delivery & Payment */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">{t("deliveryPaymentSection")}</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          {t("deliveryPaymentDesc")}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="deliveryZh">{t("deliveryZh")}</label>
            <textarea
              id="deliveryZh"
              rows={3}
              value={facts.delivery["zh-Hant"]}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  delivery: {
                    ...facts.delivery,
                    "zh-Hant": e.target.value,
                    zh: e.target.value,
                  },
                })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="deliveryEn">{t("deliveryEn")}</label>
            <textarea
              id="deliveryEn"
              rows={3}
              value={facts.delivery.en}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  delivery: { ...facts.delivery, en: e.target.value },
                })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="paymentZh">{t("paymentZh")}</label>
            <textarea
              id="paymentZh"
              rows={3}
              value={facts.payment["zh-Hant"]}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  payment: {
                    ...facts.payment,
                    "zh-Hant": e.target.value,
                    zh: e.target.value,
                  },
                })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="paymentEn">{t("paymentEn")}</label>
            <textarea
              id="paymentEn"
              rows={3}
              value={facts.payment.en}
              onChange={(e) =>
                setFacts({
                  ...facts,
                  payment: { ...facts.payment, en: e.target.value },
                })
              }
              required
            />
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
        >
          {saving ? t("saving") : t("saveChanges")}
        </button>
      </div>
    </form>
  );
}
