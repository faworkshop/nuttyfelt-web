"use client";

import { clearHomeHeroAction } from "@/app/[locale]/admin/home-hero/actions";
import { useRouter } from "@/i18n/navigation";
import { uploadHomeHeroImage } from "@/lib/admin/studio-upload-client";
import { studioPublicPath } from "@/lib/studio-uploads";
import { useState } from "react";

type Props = {
  storageKey: string | null;
};

export function HomeHeroUpload({ storageKey }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrl = storageKey ? studioPublicPath(storageKey) : null;

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setBusy(true);
    setError(null);
    try {
      await uploadHomeHeroImage(file);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="mt-8 rounded-md border border-line bg-paper p-4 md:p-5"
      data-testid="home-hero-panel"
    >
      <h2 className="font-display text-xl text-ink">Home hero</h2>
      <p className="mt-1 font-ui text-sm text-ink-muted">
        Full-bleed image on the public home page. Independent of works photos.
        Suggested:{" "}
        <span className="text-ink">2400×1350 px (16:9)</span>, JPEG/WebP, keep
        the subject centered (sides crop on tall phones).
      </p>

      <div className="mt-4 max-w-xl">
        <div className="photo-frame aspect-[16/10] overflow-hidden rounded-md border border-line">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt=""
              className="h-full w-full object-cover"
              data-testid="home-hero-preview"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-mist font-ui text-sm text-ink-muted">
              No hero set — home falls back to a featured work cover
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 font-ui text-sm text-ink">
          <span className="btn-secondary !px-3 !py-2 text-xs">
            {busy ? "Uploading…" : previewUrl ? "Replace hero" : "Upload hero"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            data-testid="home-hero-input"
            onChange={onChange}
          />
        </label>
        {previewUrl ? (
          <form action={clearHomeHeroAction}>
            <button
              type="submit"
              className="font-ui text-xs text-danger underline-offset-4 hover:underline"
              data-testid="home-hero-clear"
              disabled={busy}
            >
              Clear hero
            </button>
          </form>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 font-ui text-sm text-danger" data-testid="home-hero-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
