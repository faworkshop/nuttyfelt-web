"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveProcessAction } from "@/app/[locale]/admin/content/process/actions";
import { Link } from "@/i18n/navigation";
import type { CraftPhoto, ProcessPageData } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";

type Props = {
  initialData: ProcessPageData;
  initialPhotoUrls: [string, string, string];
  initialFacts: OfferingFacts;
};

export function ProcessEditorForm({
  initialData,
  initialPhotoUrls,
  initialFacts,
}: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<ProcessPageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [photoUrls, setPhotoUrls] =
    useState<[string, string, string]>(initialPhotoUrls);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handlePhotoUpload(index: number, file: File) {
    setError(null);
    setUploadingIndex(index);
    try {
      const res = await fetch("/api/admin/content/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: "process",
          slot: `photo${index + 1}`,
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

      const nextPhotos = [...data.photos] as [
        CraftPhoto,
        CraftPhoto,
        CraftPhoto,
      ];
      nextPhotos[index] = {
        ...nextPhotos[index],
        storageKey,
      };
      setData((prev) => ({ ...prev, photos: nextPhotos }));

      const nextUrls = [...photoUrls] as [string, string, string];
      nextUrls[index] = publicUrl;
      setPhotoUrls(nextUrls);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingIndex(null);
    }
  }

  function handleAltChange(
    index: number,
    lang: "altZh" | "altEn",
    value: string,
  ) {
    const nextPhotos = [...data.photos] as [CraftPhoto, CraftPhoto, CraftPhoto];
    nextPhotos[index] = {
      ...nextPhotos[index],
      [lang]: value,
    };
    setData((prev) => ({ ...prev, photos: nextPhotos }));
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

    setSaving(true);
    try {
      const res = await saveProcessAction(data);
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
        <h2 className="font-display text-xl text-ink">{t("processTitle")}</h2>
        <Link
          href="/process"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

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

        <TokenInvolvedTable
          texts={[data.titleZh, data.titleEn, data.ledeZh, data.ledeEn]}
          facts={facts}
          onSaved={setFacts}
        />
      </section>

      {/* Section Headings & CTA */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">
          Section headings &amp; CTA button
        </h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Customize the headings for the three core sections and the primary booking action.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="priceSectionTitleZh">Price section heading (Chinese)</label>
            <input
              id="priceSectionTitleZh"
              type="text"
              value={data.priceSectionTitleZh}
              onChange={(e) =>
                setData({ ...data, priceSectionTitleZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="priceSectionTitleEn">Price section heading (English)</label>
            <input
              id="priceSectionTitleEn"
              type="text"
              value={data.priceSectionTitleEn}
              onChange={(e) =>
                setData({ ...data, priceSectionTitleEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="timingSectionTitleZh">Timing section heading (Chinese)</label>
            <input
              id="timingSectionTitleZh"
              type="text"
              value={data.timingSectionTitleZh}
              onChange={(e) =>
                setData({ ...data, timingSectionTitleZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="timingSectionTitleEn">Timing section heading (English)</label>
            <input
              id="timingSectionTitleEn"
              type="text"
              value={data.timingSectionTitleEn}
              onChange={(e) =>
                setData({ ...data, timingSectionTitleEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="revisionsSectionTitleZh">Revisions section heading (Chinese)</label>
            <input
              id="revisionsSectionTitleZh"
              type="text"
              value={data.revisionsSectionTitleZh}
              onChange={(e) =>
                setData({ ...data, revisionsSectionTitleZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="revisionsSectionTitleEn">Revisions section heading (English)</label>
            <input
              id="revisionsSectionTitleEn"
              type="text"
              value={data.revisionsSectionTitleEn}
              onChange={(e) =>
                setData({ ...data, revisionsSectionTitleEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="ctaTextZh">Booking CTA button (Chinese)</label>
            <input
              id="ctaTextZh"
              type="text"
              value={data.ctaTextZh}
              onChange={(e) =>
                setData({ ...data, ctaTextZh: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="ctaTextEn">Booking CTA button (English)</label>
            <input
              id="ctaTextEn"
              type="text"
              value={data.ctaTextEn}
              onChange={(e) =>
                setData({ ...data, ctaTextEn: e.target.value })
              }
              required
            />
          </div>
        </div>

        <TokenInvolvedTable
          texts={[
            data.priceSectionTitleZh,
            data.priceSectionTitleEn,
            data.timingSectionTitleZh,
            data.timingSectionTitleEn,
            data.revisionsSectionTitleZh,
            data.revisionsSectionTitleEn,
            data.ctaTextZh,
            data.ctaTextEn,
          ]}
          facts={facts}
          onSaved={setFacts}
        />
      </section>

      {/* 3 Craftsmanship Photos */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">
          Craftsmanship gallery photos (3)
        </h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Studio process photos displayed at the bottom of the Process page.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-md border border-line/60 bg-mist/20 p-3"
            >
              <div className="photo-frame aspect-4/3 overflow-hidden rounded border border-line bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrls[idx]}
                  alt={`Process photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <label className="btn-secondary inline-flex cursor-pointer justify-center text-xs">
                <span>
                  {uploadingIndex === idx ? t("uploading") : t("photoUpload")}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploadingIndex !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handlePhotoUpload(idx, f);
                  }}
                />
              </label>

              <div className="field mt-2">
                <label className="text-xs">Alt text (Chinese)</label>
                <input
                  type="text"
                  value={data.photos[idx]?.altZh ?? ""}
                  onChange={(e) =>
                    handleAltChange(idx, "altZh", e.target.value)
                  }
                />
              </div>
              <div className="field">
                <label className="text-xs">Alt text (English)</label>
                <input
                  type="text"
                  value={data.photos[idx]?.altEn ?? ""}
                  onChange={(e) =>
                    handleAltChange(idx, "altEn", e.target.value)
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  );
}
