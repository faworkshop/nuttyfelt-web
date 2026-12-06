"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { saveAboutAction } from "@/app/[locale]/admin/content/about/actions";
import { Link } from "@/i18n/navigation";
import type { AboutPageData } from "@/lib/admin/page-content";
import type { OfferingFacts } from "@/lib/offering";
import { TokenInvolvedTable } from "./TokenInvolvedTable";

type Props = {
  initialData: AboutPageData;
  initialImageUrl: string;
  initialFacts: OfferingFacts;
};

export function AboutEditorForm({
  initialData,
  initialImageUrl,
  initialFacts,
}: Props) {
  const t = useTranslations("admin.content");
  const [data, setData] = useState<AboutPageData>(initialData);
  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleFileUpload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const res = await fetch("/api/admin/content/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: "about",
          slot: "portrait",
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

      setData((prev) => ({
        ...prev,
        portraitStorageKey: storageKey,
        portraitContentType: file.type,
      }));
      setImageUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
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
    if (!data.bodyZh.trim() || !data.bodyEn.trim()) {
      setError("Body copy is required in both Chinese and English.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveAboutAction(data);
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
        <h2 className="font-display text-xl text-ink">{t("aboutTitle")}</h2>
        <Link
          href="/about"
          target="_blank"
          className="font-ui text-xs text-brass-deep underline-offset-4 hover:underline"
        >
          {t("preview")} ↗
        </Link>
      </div>

      {/* Portrait photo */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Portrait photo</h3>
        <p className="mt-1 font-ui text-xs text-ink-muted">
          Studio portrait displayed on the About page.
        </p>

        <div className="mt-4 flex flex-col items-start gap-6 sm:flex-row">
          <div className="photo-frame aspect-[4/5] w-40 overflow-hidden rounded-md border border-line bg-mist/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Portrait preview"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-3">
            <label className="btn-secondary inline-flex cursor-pointer text-sm">
              <span>{uploading ? t("uploading") : t("photoUpload")}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFileUpload(f);
                }}
              />
            </label>
            <p className="font-ui text-xs text-ink-muted">
              JPG, PNG, or WebP. Up to 15 MB.
            </p>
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

      {/* Body */}
      <section className="rounded-md border border-line bg-paper p-5 sm:p-6">
        <h3 className="font-display text-base text-ink">Body narrative</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="bodyZh">Body copy (Chinese)</label>
            <textarea
              id="bodyZh"
              rows={5}
              value={data.bodyZh}
              onChange={(e) => setData({ ...data, bodyZh: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="bodyEn">Body copy (English)</label>
            <textarea
              id="bodyEn"
              rows={5}
              value={data.bodyEn}
              onChange={(e) => setData({ ...data, bodyEn: e.target.value })}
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
            data.bodyZh,
            data.bodyEn,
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
