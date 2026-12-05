"use client";

import { useState } from "react";
import { saveOfferingAction } from "@/app/[locale]/admin/offering/actions";
import type { OfferingFacts } from "@/lib/offering";

type Props = {
  initialFacts: OfferingFacts;
};

export function OfferingEditorForm({ initialFacts }: Props) {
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
    if (!facts.currency.trim()) return "Currency is required.";
    if (facts.regularPrice <= 0) return "Regular price must be greater than 0.";
    if (facts.earlyBirdPrice <= 0) return "Early-bird price must be greater than 0.";
    if (facts.earlyBirdPrice > facts.regularPrice) {
      return "Early-bird price cannot exceed regular price.";
    }
    if (facts.haloCm.shortHair <= 0 || facts.haloCm.longHair <= 0) {
      return "Halo sizes must be positive numbers.";
    }

    if (
      !facts.earlyBirdRequirements["zh-Hant"].trim() ||
      !facts.earlyBirdRequirements.en.trim()
    ) {
      return "Early-bird requirements must be filled in both Chinese and English.";
    }

    const incZh = parseList(includedZh);
    const incEn = parseList(includedEn);
    if (incZh.length === 0 || incEn.length === 0) {
      return "Included items must have at least one entry in both Chinese and English.";
    }

    const notZh = parseList(notOfferedZh);
    const notEn = parseList(notOfferedEn);
    if (notZh.length === 0 || notEn.length === 0) {
      return "Not offered items must have at least one entry in both Chinese and English.";
    }

    if (!facts.makingTime["zh-Hant"].trim() || !facts.makingTime.en.trim()) {
      return "Making time must be filled in both Chinese and English.";
    }
    if (!facts.capacity["zh-Hant"].trim() || !facts.capacity.en.trim()) {
      return "Capacity must be filled in both Chinese and English.";
    }
    if (!facts.delivery["zh-Hant"].trim() || !facts.delivery.en.trim()) {
      return "Delivery terms must be filled in both Chinese and English.";
    }
    if (!facts.payment["zh-Hant"].trim() || !facts.payment.en.trim()) {
      return "Payment terms must be filled in both Chinese and English.";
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
          Offering facts and terms saved successfully. Public pages and /llms.txt
          have been updated!
        </div>
      )}

      {/* Price Confirmation Modal */}
      {showPriceConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-md border border-line bg-paper p-6 shadow-lg">
            <h2 className="font-display text-xl text-ink">
              Confirm price change
            </h2>
            <p className="mt-3 font-ui text-sm text-ink-muted">
              You are modifying the public pricing. This change will immediately
              update the Process page, FAQ, structured data, and /llms.txt.
            </p>
            <div className="mt-4 space-y-2 rounded-md bg-mist/40 p-3 font-ui text-sm">
              {facts.regularPrice !== initialFacts.regularPrice && (
                <p>
                  <span className="text-ink-muted">Regular price: </span>
                  <span className="line-through">
                    HK${initialFacts.regularPrice}
                  </span>{" "}
                  → <strong className="text-ink">HK${facts.regularPrice}</strong>
                </p>
              )}
              {facts.earlyBirdPrice !== initialFacts.earlyBirdPrice && (
                <p>
                  <span className="text-ink-muted">Early-bird price: </span>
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
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => void performSave()}
              >
                Confirm &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Price & Early Bird */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink">
          Pricing &amp; Early-bird
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Regular commission price and introductory early-bird tier.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="currency">Currency</label>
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
            <label htmlFor="regularPrice">Regular price</label>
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
            <label htmlFor="earlyBirdPrice">Early-bird price</label>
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
            <label htmlFor="earlyBirdLimit">Early-bird client limit</label>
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
              Early-bird requirements (Chinese)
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
            Early-bird requirements (English)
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
        <h2 className="font-display text-lg text-ink">Halo plate sizes</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Diameter of the brass halo plate in centimeters.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="shortHairCm">Short-hair diameter (cm)</label>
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
            <label htmlFor="longHairCm">Long-hair diameter (cm)</label>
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
        <h2 className="font-display text-lg text-ink">Included items</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          List what is included in each commission box (one item per line).
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="includedZh">Included items (Chinese)</label>
            <textarea
              id="includedZh"
              rows={5}
              value={includedZh}
              onChange={(e) => setIncludedZh(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="includedEn">Included items (English)</label>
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
        <h2 className="font-display text-lg text-ink">What is not offered</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Exclusions to preserve realism and craft quality (one item per line).
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="notOfferedZh">Not offered items (Chinese)</label>
            <textarea
              id="notOfferedZh"
              rows={4}
              value={notOfferedZh}
              onChange={(e) => setNotOfferedZh(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="notOfferedEn">Not offered items (English)</label>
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
          Timing, capacity &amp; replies
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Expected lead time, studio throughput, and reply targets.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="makingTimeZh">Making time description (Chinese)</label>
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
            <label htmlFor="makingTimeEn">Making time description (English)</label>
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
            <label htmlFor="capacityZh">Monthly capacity (Chinese)</label>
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
            <label htmlFor="capacityEn">Monthly capacity (English)</label>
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
            <label htmlFor="replyAimDays">Reply aim (days)</label>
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
          Deposit &amp; Revisions
        </h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Deposit schedule and revision policy.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="field">
            <label htmlFor="depositPercent">Deposit percentage (%)</label>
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
            <label htmlFor="depositDueDays">Deposit due within (days)</label>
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
            <label htmlFor="minorRevisions">Minor revisions limit</label>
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
        <h2 className="font-display text-lg text-ink">Delivery &amp; Payment</h2>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Handover arrangements and off-site payment methods.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="deliveryZh">Delivery terms (Chinese)</label>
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
            <label htmlFor="deliveryEn">Delivery terms (English)</label>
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
            <label htmlFor="paymentZh">Payment terms (Chinese)</label>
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
            <label htmlFor="paymentEn">Payment terms (English)</label>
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
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
