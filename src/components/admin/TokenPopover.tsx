"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import { updateOfferingTokenFieldAction } from "@/app/[locale]/admin/offering/actions";
import type { OfferingFacts } from "@/lib/offering";
import {
  TOKEN_MAP,
  type TokenDefinition,
} from "@/lib/offering-tokens";

type TokenPopoverProps = {
  token: TokenDefinition;
  facts: OfferingFacts;
  onSaved?: (updatedFacts: OfferingFacts) => void;
  onClose: () => void;
};

export function TokenPopover({
  token,
  facts,
  onSaved,
  onClose,
}: TokenPopoverProps) {
  const locale = useLocale();
  const isEn = locale === "en";

  // Initial values based on token
  const initialResolved = token.resolve(facts, locale);
  let initZh = "";
  let initEn = "";

  switch (token.key) {
    case "price.regular":
      initZh = String(facts.regularPrice);
      initEn = String(facts.regularPrice);
      break;
    case "price.earlybird":
      initZh = String(facts.earlyBirdPrice);
      initEn = String(facts.earlyBirdPrice);
      break;
    case "earlybird.quota":
      initZh = String(facts.earlyBirdLimit);
      initEn = String(facts.earlyBirdLimit);
      break;
    case "earlybird.requirement":
      initZh = facts.earlyBirdRequirements["zh-Hant"];
      initEn = facts.earlyBirdRequirements.en;
      break;
    case "halo.size.short":
      initZh = String(facts.haloCm.shortHair);
      initEn = String(facts.haloCm.shortHair);
      break;
    case "halo.size.long":
      initZh = String(facts.haloCm.longHair);
      initEn = String(facts.haloCm.longHair);
      break;
    case "timing.making_time":
      initZh = facts.makingTime["zh-Hant"];
      initEn = facts.makingTime.en;
      break;
    case "timing.capacity":
      initZh = facts.capacity["zh-Hant"];
      initEn = facts.capacity.en;
      break;
    case "timing.reply_aim":
      initZh = String(facts.replyAimDays);
      initEn = String(facts.replyAimDays);
      break;
    case "deposit.percent":
      initZh = String(facts.depositPercent);
      initEn = String(facts.depositPercent);
      break;
    case "deposit.due_days":
      initZh = String(facts.depositDueDays);
      initEn = String(facts.depositDueDays);
      break;
    case "revisions.minor":
      initZh = String(facts.minorRevisions);
      initEn = String(facts.minorRevisions);
      break;
    case "delivery":
      initZh = facts.delivery["zh-Hant"];
      initEn = facts.delivery.en;
      break;
    case "payment":
      initZh = facts.payment["zh-Hant"];
      initEn = facts.payment.en;
      break;
    default:
      initZh = initialResolved;
      initEn = initialResolved;
  }

  const [valZh, setValZh] = useState(initZh);
  const [valEn, setValEn] = useState(initEn);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBilingual = [
    "earlybird.requirement",
    "timing.making_time",
    "timing.capacity",
    "delivery",
    "payment",
  ].includes(token.key);

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      const res = await updateOfferingTokenFieldAction(token.key, valZh, valEn);
      if (!res.success) {
        setError(res.errors?.join(" ") || "Failed to update field");
      } else {
        if (res.facts && onSaved) {
          onSaved(res.facts);
        }
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving token value");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-md border border-line bg-paper p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-line/60 pb-3">
          <div>
            <span className="font-mono text-xs font-semibold text-brass-deep">
              {`{${token.key}}`}
            </span>
            <h3 className="font-display text-base text-ink">
              {isEn ? token.labelEn : token.labelZh}
            </h3>
          </div>
          <button
            type="button"
            className="text-ink-muted hover:text-ink"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded border border-danger/40 bg-danger/10 p-2 font-ui text-xs text-danger">
            {error}
          </div>
        )}

        <div className="mt-4 space-y-3 font-ui text-sm">
          {isBilingual ? (
            <>
              <div className="field">
                <label className="text-xs">
                  {isEn ? "Chinese value" : "中文數值"}
                </label>
                <textarea
                  rows={2}
                  value={valZh}
                  onChange={(e) => setValZh(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="field">
                <label className="text-xs">
                  {isEn ? "English value" : "英文數值"}
                </label>
                <textarea
                  rows={2}
                  value={valEn}
                  onChange={(e) => setValEn(e.target.value)}
                  className="text-sm"
                />
              </div>
            </>
          ) : (
            <div className="field">
              <label className="text-xs">
                {isEn ? "Field value" : "設定數值"}
              </label>
              <input
                type={token.type === "number" ? "number" : "text"}
                value={valZh}
                onChange={(e) => {
                  setValZh(e.target.value);
                  setValEn(e.target.value);
                }}
                className="text-sm"
              />
            </div>
          )}

          <p className="text-xs text-ink-muted">
            {isEn
              ? "Saving updates this field in Offering & terms immediately across all pages."
              : "儲存後會即時同步更新「落單需知與條款」及全站相關頁面。"}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3 font-ui text-sm">
          <button
            type="button"
            className="btn-secondary text-xs"
            onClick={onClose}
          >
            {isEn ? "Cancel" : "取消"}
          </button>
          <button
            type="button"
            className="btn-primary text-xs"
            disabled={saving}
            onClick={() => void handleSave()}
          >
            {saving ? (isEn ? "Saving…" : "儲存中…") : isEn ? "Save token value" : "更新變數數值"}
          </button>
        </div>
      </div>
    </div>
  );
}

type TokenBadgeProps = {
  tokenKey: string;
  facts: OfferingFacts;
  onSaved?: (updatedFacts: OfferingFacts) => void;
};

export function TokenBadge({ tokenKey, facts, onSaved }: TokenBadgeProps) {
  const locale = useLocale();
  const isEn = locale === "en";
  const [open, setOpen] = useState(false);

  const cleanKey = tokenKey.replace(/^{|}$/g, "");
  const token = TOKEN_MAP.get(cleanKey);

  if (!token) {
    return (
      <span className="inline-block rounded bg-mist/60 px-1.5 py-0.5 font-mono text-xs text-ink-muted">
        {`{${cleanKey}}`}
      </span>
    );
  }

  const resolved = token.resolve(facts, locale);
  const tooltipText = isEn
    ? `Current: ${resolved} (Click to edit in Offering & terms)`
    : `目前數值：${resolved}（點擊可直接修改條款）`;

  return (
    <>
      <button
        type="button"
        title={tooltipText}
        onClick={() => setOpen(true)}
        className="group relative inline-flex items-center gap-1 rounded bg-brass/15 px-2 py-0.5 font-mono text-xs font-medium text-brass-deep transition hover:bg-brass/25 hover:text-ink focus:outline-hidden"
      >
        <span>{`{${token.key}}`}</span>
        <span className="text-[10px] text-ink-muted group-hover:text-ink">
          ({resolved})
        </span>

        {/* Hover Tooltip */}
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 scale-95 opacity-0 transition-all duration-150 group-hover:scale-100 group-hover:opacity-100 z-30 whitespace-nowrap rounded bg-ink px-2 py-1 font-ui text-[11px] text-paper shadow-md">
          {tooltipText}
        </span>
      </button>

      {open && (
        <TokenPopover
          token={token}
          facts={facts}
          onSaved={onSaved}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

type TokenHelperBarProps = {
  facts: OfferingFacts;
  onInsertToken: (tokenString: string) => void;
  onSaved?: (updatedFacts: OfferingFacts) => void;
};

export function TokenHelperBar({
  facts,
  onInsertToken,
  onSaved,
}: TokenHelperBarProps) {
  const locale = useLocale();
  const isEn = locale === "en";

  const popular = [
    "price.regular",
    "price.earlybird",
    "earlybird.quota",
    "earlybird.requirement",
    "halo.size.short",
    "halo.size.long",
    "timing.making_time",
    "deposit.percent",
    "revisions.minor",
  ];

  return (
    <div className="mt-2 rounded border border-line/60 bg-mist/20 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-ui text-xs font-medium text-ink-muted">
          {isEn ? "Insert Offering token:" : "插入條款變數："}
        </span>
        <span className="font-ui text-[11px] text-ink-muted">
          {isEn
            ? "Hover to see value · Click badge to edit in Offering & terms"
            : "懸浮查看數值 · 點擊直接修改條款"}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {popular.map((key) => {
          const t = TOKEN_MAP.get(key);
          if (!t) return null;
          return (
            <div key={key} className="inline-flex items-center gap-1">
              <button
                type="button"
                className="rounded border border-line bg-paper px-2 py-0.5 font-mono text-xs text-ink hover:border-brass hover:bg-mist/40"
                onClick={() => onInsertToken(`{${key}}`)}
                title={isEn ? `Insert {${key}}` : `插入 {${key}}`}
              >
                + {`{${key}}`}
              </button>
              <TokenBadge tokenKey={key} facts={facts} onSaved={onSaved} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
