"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveHomeAction } from "@/app/[locale]/admin/content/home/actions";
import { Link } from "@/i18n/navigation";
import type { HomePageData } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";
import { TokenHelperBar } from "./TokenPopover";
import { TokenTextPreview } from "./TokenTextPreview";

type Props = {
  initialData: HomePageData;
  initialFacts: OfferingFacts;
};

export function HomeEditorForm({ initialData, initialFacts }: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<HomePageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!data.headlineZh.trim() || !data.headlineEn.trim()) {
      setError("Headline is required in both Chinese and English.");
      return;
    }
    if (!data.ledeZh.trim() || !data.ledeEn.trim()) {
      setError("Hero lede is required in both Chinese and English.");
      return;
    }
    if (!data.howTitleZh.trim() || !data.howTitleEn.trim()) {
      setError("Process section title is required in both Chinese and English.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveHomeAction(data);
      if (!res.success) {
        setError(res.errors?.join(" ") || "Failed to save content");
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-8" noValidate onSubmit={handleSubmit}>
      {error && (
        <div className="rounded-md border border-danger/40 bg-danger/10 p-4 font-ui text-sm text-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md border border-brass/50 bg-brass/10 p-4 font-ui text-sm text-ink">
          {t("saveSuccess")}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-ink">{t("homeTitle")}</h2>
        <Link
          href="/"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

      {/* 1. Hero headline and lede */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Hero section</h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Headline and introductory paragraph at the top of the Home page.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="headlineZh">Headline (Chinese)</label>
            <input
              id="headlineZh"
              type="text"
              value={data.headlineZh}
              onChange={(e) =>
                setData({ ...data, headlineZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="headlineEn">Headline (English)</label>
            <input
              id="headlineEn"
              type="text"
              value={data.headlineEn}
              onChange={(e) =>
                setData({ ...data, headlineEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="ledeZh">Lede (Chinese)</label>
            <textarea
              id="ledeZh"
              rows={3}
              value={data.ledeZh}
              onChange={(e) => setData({ ...data, ledeZh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="ledeEn">Lede (English)</label>
            <textarea
              id="ledeEn"
              rows={3}
              value={data.ledeEn}
              onChange={(e) => setData({ ...data, ledeEn: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="ctaPrimaryZh">Primary CTA button (Chinese)</label>
            <input
              id="ctaPrimaryZh"
              type="text"
              value={data.ctaPrimaryZh}
              onChange={(e) =>
                setData({ ...data, ctaPrimaryZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="ctaPrimaryEn">Primary CTA button (English)</label>
            <input
              id="ctaPrimaryEn"
              type="text"
              value={data.ctaPrimaryEn}
              onChange={(e) =>
                setData({ ...data, ctaPrimaryEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="ctaSecondaryZh">Secondary CTA button (Chinese)</label>
            <input
              id="ctaSecondaryZh"
              type="text"
              value={data.ctaSecondaryZh}
              onChange={(e) =>
                setData({ ...data, ctaSecondaryZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="ctaSecondaryEn">Secondary CTA button (English)</label>
            <input
              id="ctaSecondaryEn"
              type="text"
              value={data.ctaSecondaryEn}
              onChange={(e) =>
                setData({ ...data, ctaSecondaryEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <TokenInvolvedTable
          texts={[data.headlineZh, data.headlineEn, data.ledeZh, data.ledeEn]}
          facts={facts}
          onSaved={setFacts}
        />
      </section>

      {/* 2. Process Section */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">
          Process 3-step section
        </h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          How it works title, narrative, and individual step labels.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="howTitleZh">Section title (Chinese)</label>
            <input
              id="howTitleZh"
              type="text"
              value={data.howTitleZh}
              onChange={(e) =>
                setData({ ...data, howTitleZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="howTitleEn">Section title (English)</label>
            <input
              id="howTitleEn"
              type="text"
              value={data.howTitleEn}
              onChange={(e) =>
                setData({ ...data, howTitleEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="howBodyZh">Section description (Chinese)</label>
            <textarea
              id="howBodyZh"
              rows={2}
              value={data.howBodyZh}
              onChange={(e) =>
                setData({ ...data, howBodyZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="howBodyEn">Section description (English)</label>
            <textarea
              id="howBodyEn"
              rows={2}
              value={data.howBodyEn}
              onChange={(e) =>
                setData({ ...data, howBodyEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="how1Zh">Step 01 (Chinese)</label>
            <input
              id="how1Zh"
              type="text"
              value={data.how1Zh}
              onChange={(e) => setData({ ...data, how1Zh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="how1En">Step 01 (English)</label>
            <input
              id="how1En"
              type="text"
              value={data.how1En}
              onChange={(e) => setData({ ...data, how1En: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="how2Zh">Step 02 (Chinese)</label>
            <input
              id="how2Zh"
              type="text"
              value={data.how2Zh}
              onChange={(e) => setData({ ...data, how2Zh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="how2En">Step 02 (English)</label>
            <input
              id="how2En"
              type="text"
              value={data.how2En}
              onChange={(e) => setData({ ...data, how2En: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="how3Zh">Step 03 (Chinese)</label>
            <input
              id="how3Zh"
              type="text"
              value={data.how3Zh}
              onChange={(e) => setData({ ...data, how3Zh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="how3En">Step 03 (English)</label>
            <input
              id="how3En"
              type="text"
              value={data.how3En}
              onChange={(e) => setData({ ...data, how3En: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="howLinkZh">Process link label (Chinese)</label>
            <input
              id="howLinkZh"
              type="text"
              value={data.howLinkZh}
              onChange={(e) =>
                setData({ ...data, howLinkZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="howLinkEn">Process link label (English)</label>
            <input
              id="howLinkEn"
              type="text"
              value={data.howLinkEn}
              onChange={(e) =>
                setData({ ...data, howLinkEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <TokenInvolvedTable
          texts={[
            data.howTitleZh,
            data.howTitleEn,
            data.howBodyZh,
            data.howBodyEn,
            data.how1Zh,
            data.how1En,
            data.how2Zh,
            data.how2En,
            data.how3Zh,
            data.how3En,
          ]}
          facts={facts}
          onSaved={setFacts}
        />
      </section>

      {/* 3. Capacity Section */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">
          Capacity &amp; booking callout
        </h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Use {'{makingTime}'} as a placeholder to automatically insert the lead time from Offering &amp; terms.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="capacityQuoteZh">Capacity quote (Chinese)</label>
            <textarea
              id="capacityQuoteZh"
              rows={2}
              value={data.capacityQuoteZh}
              onChange={(e) =>
                setData({ ...data, capacityQuoteZh: e.target.value })
              }
              required
            />
            <TokenTextPreview
              text={data.capacityQuoteZh}
              facts={facts}
              onSaved={setFacts}
            />
            <TokenHelperBar
              facts={facts}
              onInsertToken={(tok) =>
                setData({
                  ...data,
                  capacityQuoteZh: data.capacityQuoteZh
                    ? `${data.capacityQuoteZh} ${tok}`
                    : tok,
                })
              }
              onSaved={setFacts}
            />
          </div>
          <div className="field">
            <label htmlFor="capacityQuoteEn">Capacity quote (English)</label>
            <textarea
              id="capacityQuoteEn"
              rows={2}
              value={data.capacityQuoteEn}
              onChange={(e) =>
                setData({ ...data, capacityQuoteEn: e.target.value })
              }
              required
            />
            <TokenTextPreview
              text={data.capacityQuoteEn}
              facts={facts}
              onSaved={setFacts}
            />
            <TokenHelperBar
              facts={facts}
              onInsertToken={(tok) =>
                setData({
                  ...data,
                  capacityQuoteEn: data.capacityQuoteEn
                    ? `${data.capacityQuoteEn} ${tok}`
                    : tok,
                })
              }
              onSaved={setFacts}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="capacityCtaZh">Booking CTA button (Chinese)</label>
            <input
              id="capacityCtaZh"
              type="text"
              value={data.capacityCtaZh}
              onChange={(e) =>
                setData({ ...data, capacityCtaZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="capacityCtaEn">Booking CTA button (English)</label>
            <input
              id="capacityCtaEn"
              type="text"
              value={data.capacityCtaEn}
              onChange={(e) =>
                setData({ ...data, capacityCtaEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <TokenInvolvedTable
          texts={[
            data.capacityQuoteZh,
            data.capacityQuoteEn,
            data.capacityCtaZh,
            data.capacityCtaEn,
          ]}
          facts={facts}
          onSaved={setFacts}
        />
      </section>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  );
}
