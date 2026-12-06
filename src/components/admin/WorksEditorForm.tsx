"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveWorksAction } from "@/app/[locale]/admin/content/works/actions";
import { Link } from "@/i18n/navigation";
import type { WorksPageData } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";

type Props = {
  initialData: WorksPageData;
  initialFacts: OfferingFacts;
};

export function WorksEditorForm({ initialData, initialFacts }: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<WorksPageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!data.titleZh.trim() || !data.titleEn.trim()) {
      setError("Title is required in both Chinese and English.");
      return;
    }
    if (!data.ledeZh.trim() || !data.ledeEn.trim()) {
      setError("Lede is required in both Chinese and English.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveWorksAction(data);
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
        <h2 className="font-display text-xl text-ink">{t("worksTitle")}</h2>
        <Link
          href="/works"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Gallery title</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="titleZh">Title (Chinese)</label>
            <input
              id="titleZh"
              type="text"
              value={data.titleZh}
              onChange={(e) => setData({ ...data, titleZh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="titleEn">Title (English)</label>
            <input
              id="titleEn"
              type="text"
              value={data.titleEn}
              onChange={(e) => setData({ ...data, titleEn: e.target.value })}
              required
            />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Introduction / Lede</h3>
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

        <TokenInvolvedTable
          texts={[data.titleZh, data.titleEn, data.ledeZh, data.ledeEn]}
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
