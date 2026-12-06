"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveFaqAction } from "@/app/[locale]/admin/content/faq/actions";
import { Link } from "@/i18n/navigation";
import type { FaqPageData, FaqQuestionItem } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";
import { TokenHelperBar } from "./TokenPopover";
import { TokenTextPreview } from "./TokenTextPreview";

type Props = {
  initialData: FaqPageData;
  initialFacts: OfferingFacts;
};

export function FaqEditorForm({ initialData, initialFacts }: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<FaqPageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function addItem() {
    const newItem: FaqQuestionItem = {
      id: crypto.randomUUID(),
      qZh: "",
      qEn: "",
      aZh: "",
      aEn: "",
      visible: true,
      sortOrder: data.items.length + 1,
    };
    setData((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  }

  function removeItem(index: number) {
    const next = data.items.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, items: next }));
  }

  function moveItem(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= data.items.length) return;
    const next = [...data.items];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    next.forEach((item, i) => {
      item.sortOrder = i + 1;
    });
    setData((prev) => ({ ...prev, items: next }));
  }

  function updateItem(
    index: number,
    field: keyof FaqQuestionItem,
    val: unknown,
  ) {
    const next = [...data.items];
    next[index] = { ...next[index], [field]: val };
    setData((prev) => ({ ...prev, items: next }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!data.titleZh.trim() || !data.titleEn.trim()) {
      setError("Page title is required in both Chinese and English.");
      return;
    }
    if (!data.ledeZh.trim() || !data.ledeEn.trim()) {
      setError("Page lede is required in both Chinese and English.");
      return;
    }

    for (let i = 0; i < data.items.length; i++) {
      const it = data.items[i];
      if (!it.qZh.trim() || !it.qEn.trim()) {
        setError(`Question #${i + 1} must be filled in both Chinese and English.`);
        return;
      }
      if (!it.aZh.trim() || !it.aEn.trim()) {
        setError(`Answer #${i + 1} must be filled in both Chinese and English.`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await saveFaqAction(data);
      if (!res.success) {
        setError(res.errors?.join(" ") || "Failed to save questions");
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
        <div>
          <h2 className="font-display text-xl text-ink">{t("faqTitle")}</h2>
          <p className="mt-1 font-ui text-xs text-ink-muted">
            Customize FAQ header and all questions. Embed tokens like {"{price.regular}"} to automatically keep pricing and terms in sync. Click any token badge to edit its value directly.
          </p>
        </div>
        <Link
          href="/faq"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

      {/* Page Title & Lede */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Header copy</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="faqTitleZh">Title (Chinese)</label>
            <input
              id="faqTitleZh"
              type="text"
              value={data.titleZh}
              onChange={(e) => setData({ ...data, titleZh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="faqTitleEn">Title (English)</label>
            <input
              id="faqTitleEn"
              type="text"
              value={data.titleEn}
              onChange={(e) => setData({ ...data, titleEn: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="faqLedeZh">Lede (Chinese)</label>
            <textarea
              id="faqLedeZh"
              rows={2}
              value={data.ledeZh}
              onChange={(e) => setData({ ...data, ledeZh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="faqLedeEn">Lede (English)</label>
            <textarea
              id="faqLedeEn"
              rows={2}
              value={data.ledeEn}
              onChange={(e) => setData({ ...data, ledeEn: e.target.value })}
              required
            />
          </div>
        </div>
      </section>

      {/* Questions list */}
      <div className="space-y-6">
        {data.items.map((item, idx) => (
          <section
            key={item.id}
            className="rounded-md border border-line bg-paper p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-line/60 pb-3">
              <span className="font-ui text-sm font-medium text-ink">
                #{idx + 1}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  className="rounded border border-line px-2 py-0.5 font-ui text-xs text-ink-muted hover:border-brass disabled:opacity-30"
                  onClick={() => moveItem(idx, "up")}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === data.items.length - 1}
                  className="rounded border border-line px-2 py-0.5 font-ui text-xs text-ink-muted hover:border-brass disabled:opacity-30"
                  onClick={() => moveItem(idx, "down")}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="rounded border border-danger/40 px-2 py-0.5 font-ui text-xs text-danger hover:bg-danger/10"
                  onClick={() => removeItem(idx)}
                >
                  {t("faqDelete")}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="field">
                <label>{t("faqQZh")}</label>
                <input
                  type="text"
                  value={item.qZh}
                  onChange={(e) => updateItem(idx, "qZh", e.target.value)}
                  required
                />
                <TokenTextPreview
                  text={item.qZh}
                  facts={facts}
                  onSaved={setFacts}
                />
              </div>
              <div className="field">
                <label>{t("faqQEn")}</label>
                <input
                  type="text"
                  value={item.qEn}
                  onChange={(e) => updateItem(idx, "qEn", e.target.value)}
                  required
                />
                <TokenTextPreview
                  text={item.qEn}
                  facts={facts}
                  onSaved={setFacts}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="field">
                <label>{t("faqAZh")}</label>
                <textarea
                  rows={3}
                  value={item.aZh}
                  onChange={(e) => updateItem(idx, "aZh", e.target.value)}
                  required
                />
                <TokenTextPreview
                  text={item.aZh}
                  facts={facts}
                  onSaved={setFacts}
                />
                <TokenHelperBar
                  facts={facts}
                  onInsertToken={(tok) => {
                    updateItem(
                      idx,
                      "aZh",
                      item.aZh ? `${item.aZh} ${tok}` : tok,
                    );
                  }}
                  onSaved={setFacts}
                />
              </div>
              <div className="field">
                <label>{t("faqAEn")}</label>
                <textarea
                  rows={3}
                  value={item.aEn}
                  onChange={(e) => updateItem(idx, "aEn", e.target.value)}
                  required
                />
                <TokenTextPreview
                  text={item.aEn}
                  facts={facts}
                  onSaved={setFacts}
                />
                <TokenHelperBar
                  facts={facts}
                  onInsertToken={(tok) => {
                    updateItem(
                      idx,
                      "aEn",
                      item.aEn ? `${item.aEn} ${tok}` : tok,
                    );
                  }}
                  onSaved={setFacts}
                />
              </div>
            </div>

            {/* Token Table for this question */}
            <TokenInvolvedTable
              texts={[item.qZh, item.qEn, item.aZh, item.aEn]}
              facts={facts}
              onSaved={setFacts}
            />

            <div className="mt-3 flex items-center gap-2">
              <input
                id={`vis-${item.id}`}
                type="checkbox"
                checked={item.visible}
                onChange={(e) => updateItem(idx, "visible", e.target.checked)}
                className="h-4 w-4 rounded border-line text-brass focus:ring-brass"
              />
              <label
                htmlFor={`vis-${item.id}`}
                className="font-ui text-xs text-ink-muted"
              >
                {t("faqVisible")}
              </label>
            </div>
          </section>
        ))}

        <button
          type="button"
          className="btn-secondary w-full py-3 text-sm"
          onClick={addItem}
        >
          + {t("addFaq")}
        </button>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  );
}
