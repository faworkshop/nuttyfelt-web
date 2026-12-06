"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveHaloAction } from "@/app/[locale]/admin/content/halo/actions";
import { Link } from "@/i18n/navigation";
import type { HaloPageData } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";

type Props = {
  initialData: HaloPageData;
  initialBannerUrl: string;
  initialDisplayUrl: string;
  initialFacts: OfferingFacts;
};

export function HaloEditorForm({
  initialData,
  initialBannerUrl,
  initialDisplayUrl,
  initialFacts,
}: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<HaloPageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [bannerUrl, setBannerUrl] = useState(initialBannerUrl);
  const [displayUrl, setDisplayUrl] = useState(initialDisplayUrl);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleImageUpload(slot: "banner" | "display", file: File) {
    setError(null);
    setUploadingSlot(slot);
    try {
      const res = await fetch("/api/admin/content/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: "halo",
          slot,
          filename: file.name,
          contentType: file.type,
          sizeBytes: file.size,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to get upload URL");
      }

      const { uploadUrl, storageKey, publicUrl, headers } = await res.json();
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers,
        body: file,
      });

      if (!putRes.ok) {
        throw new Error("Failed to upload image to storage");
      }

      if (slot === "banner") {
        setData((prev) => ({ ...prev, bannerStorageKey: storageKey }));
        setBannerUrl(publicUrl);
      } else {
        setData((prev) => ({ ...prev, displayStorageKey: storageKey }));
        setDisplayUrl(publicUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingSlot(null);
    }
  }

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
    if (!data.body1Zh.trim() || !data.body1En.trim()) {
      setError("Paragraph 1 is required in both Chinese and English.");
      return;
    }
    if (!data.body2Zh.trim() || !data.body2En.trim()) {
      setError("Paragraph 2 is required in both Chinese and English.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveHaloAction(data);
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
        <h2 className="font-display text-xl text-ink">{t("haloTitle")}</h2>
        <Link
          href="/halo"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

      {/* Banner & Display photos */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Photography</h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {/* Banner */}
          <div className="flex flex-col gap-3 rounded-md border border-line/60 bg-mist/20 p-4">
            <span className="font-ui text-xs font-medium text-ink">
              Top hero banner
            </span>
            <div className="photo-frame aspect-16/9 overflow-hidden rounded border border-line bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bannerUrl}
                alt="Halo banner"
                className="h-full w-full object-cover"
              />
            </div>
            <label className="btn-secondary inline-flex cursor-pointer justify-center text-xs">
              <span>
                {uploadingSlot === "banner" ? t("uploading") : t("photoUpload")}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploadingSlot !== null}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImageUpload("banner", f);
                }}
              />
            </label>
          </div>

          {/* Display */}
          <div className="flex flex-col gap-3 rounded-md border border-line/60 bg-mist/20 p-4">
            <span className="font-ui text-xs font-medium text-ink">
              Easel display photo
            </span>
            <div className="photo-frame aspect-4/5 overflow-hidden rounded border border-line bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayUrl}
                alt="Halo display"
                className="h-full w-full object-cover"
              />
            </div>
            <label className="btn-secondary inline-flex cursor-pointer justify-center text-xs">
              <span>
                {uploadingSlot === "display"
                  ? t("uploading")
                  : t("photoUpload")}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploadingSlot !== null}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImageUpload("display", f);
                }}
              />
            </label>
          </div>
        </div>
      </section>

      {/* Titles */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Page title</h3>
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

      {/* Lede */}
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
      </section>

      {/* Paragraph 1 */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Paragraph 1</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="body1Zh">Paragraph 1 (Chinese)</label>
            <textarea
              id="body1Zh"
              rows={3}
              value={data.body1Zh}
              onChange={(e) => setData({ ...data, body1Zh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="body1En">Paragraph 1 (English)</label>
            <textarea
              id="body1En"
              rows={3}
              value={data.body1En}
              onChange={(e) => setData({ ...data, body1En: e.target.value })}
              required
            />
          </div>
        </div>
      </section>

      {/* Paragraph 2 */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Paragraph 2</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="body2Zh">Paragraph 2 (Chinese)</label>
            <textarea
              id="body2Zh"
              rows={3}
              value={data.body2Zh}
              onChange={(e) => setData({ ...data, body2Zh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="body2En">Paragraph 2 (English)</label>
            <textarea
              id="body2En"
              rows={3}
              value={data.body2En}
              onChange={(e) => setData({ ...data, body2En: e.target.value })}
              required
            />
          </div>
        </div>

        <TokenInvolvedTable
          texts={[
            data.titleZh,
            data.titleEn,
            data.ledeZh,
            data.ledeEn,
            data.body1Zh,
            data.body1En,
            data.body2Zh,
            data.body2En,
            data.ctaTextZh,
            data.ctaTextEn,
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
