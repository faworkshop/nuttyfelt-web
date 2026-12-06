"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import { addCustomTokenAction } from "@/app/[locale]/admin/offering/actions";
import type { CustomTokenItem, OfferingFacts } from "@/lib/offering";
import {
  getAllTokens,
  type TokenDefinition,
} from "@/lib/offering-tokens";
import { TokenPopover } from "./TokenPopover";

type AddTokenModalProps = {
  onClose: () => void;
  onAdded: (updatedFacts: OfferingFacts) => void;
};

function AddTokenModal({ onClose, onAdded }: AddTokenModalProps) {
  const locale = useLocale();
  const isEn = locale === "en";

  const [key, setKey] = useState("");
  const [labelZh, setLabelZh] = useState("");
  const [labelEn, setLabelEn] = useState("");
  const [valZh, setValZh] = useState("");
  const [valEn, setValEn] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    setError(null);
    const cleanKey = key.trim().replace(/^{|}$/g, "");
    if (!cleanKey) {
      setError(isEn ? "Token key is required." : "變數名稱不能為空。");
      return;
    }
    if (!valZh.trim() || !valEn.trim()) {
      setError(
        isEn
          ? "Both Chinese and English values are required."
          : "必須填寫中文及英文數值。",
      );
      return;
    }

    setSaving(true);
    try {
      const item: CustomTokenItem = {
        key: cleanKey,
        labelZh: labelZh.trim() || cleanKey,
        labelEn: labelEn.trim() || cleanKey,
        valueZh: valZh.trim(),
        valueEn: valEn.trim(),
        pagesZh: ["自訂條款"],
        pagesEn: ["Custom term"],
      };

      const res = await addCustomTokenAction(item);
      if (!res.success) {
        setError(res.errors?.join(" ") || "Failed to add token");
      } else {
        if (res.facts) onAdded(res.facts);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding token");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-md border border-line bg-paper p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-line/60 pb-3">
          <h3 className="font-display text-base text-ink">
            {isEn ? "Add New Offering Token" : "新增條款變數"}
          </h3>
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

        <div className="mt-4 space-y-3 font-ui text-xs">
          <div className="field">
            <label>{isEn ? "Token Key (e.g. deposit.notes)" : "變數代號 (例如 deposit.notes)"}</label>
            <div className="flex items-center gap-1 font-mono text-sm">
              <span className="text-brass-deep">{"{"}</span>
              <input
                type="text"
                placeholder="custom.my_term"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="font-mono text-xs"
              />
              <span className="text-brass-deep">{"}"}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="field">
              <label>{isEn ? "Label (zh)" : "中文說明標籤"}</label>
              <input
                type="text"
                value={labelZh}
                onChange={(e) => setLabelZh(e.target.value)}
                placeholder="例如：訂金備註"
              />
            </div>
            <div className="field">
              <label>{isEn ? "Label (en)" : "英文說明標籤"}</label>
              <input
                type="text"
                value={labelEn}
                onChange={(e) => setLabelEn(e.target.value)}
                placeholder="e.g. Deposit notes"
              />
            </div>
          </div>

          <div className="field">
            <label>{isEn ? "Value (Chinese)" : "數值 (中文)"}</label>
            <textarea
              rows={2}
              value={valZh}
              onChange={(e) => setValZh(e.target.value)}
              placeholder="中文條款數值或敘述"
            />
          </div>

          <div className="field">
            <label>{isEn ? "Value (English)" : "數值 (英文)"}</label>
            <textarea
              rows={2}
              value={valEn}
              onChange={(e) => setValEn(e.target.value)}
              placeholder="English term value or description"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 font-ui text-xs">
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
            onClick={() => void handleAdd()}
          >
            {saving ? (isEn ? "Adding…" : "新增中…") : isEn ? "Add token" : "確認新增"}
          </button>
        </div>
      </div>
    </div>
  );
}

type Props = {
  initialFacts: OfferingFacts;
  onFactsUpdated?: (facts: OfferingFacts) => void;
};

export function OfferingTokensTable({
  initialFacts,
  onFactsUpdated,
}: Props) {
  const locale = useLocale();
  const isEn = locale === "en";

  const [facts, setFacts] = useState<OfferingFacts>(initialFacts);
  const [activeToken, setActiveToken] = useState<TokenDefinition | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");

  const allTokens = getAllTokens(facts);
  const filteredTokens = allTokens.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.key.toLowerCase().includes(q) ||
      t.labelZh.toLowerCase().includes(q) ||
      t.labelEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl text-ink">
            {isEn ? "Offering & Terms Token Values" : "落單需知與條款變數總覽"}
          </h2>
          <p className="mt-1 font-ui text-xs text-ink-muted">
            {isEn
              ? "All dynamic offering facts across Nuttyfelt. Click any row to edit its value and sync all referencing pages."
              : "Nuttyfelt 全站條款與規格變數。點擊任一行即可編輯數值，全站引用頁面將即時同步更新。"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder={isEn ? "Filter tokens…" : "搜尋變數名稱…"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-48 text-xs sm:w-64"
          />
          <button
            type="button"
            className="btn-primary py-2 text-xs"
            onClick={() => setShowAddModal(true)}
          >
            + {isEn ? "Add token" : "新增變數"}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-line bg-paper shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-ui text-sm">
            <thead>
              <tr className="border-b border-line bg-mist/30 text-ink-muted">
                <th className="px-4 py-3 font-medium">Token</th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Value (zh)" : "數值 (中文)"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Value (en)" : "數值 (英文)"}
                </th>
                <th className="px-4 py-3 font-medium">
                  {isEn ? "Pages" : "引用頁面"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filteredTokens.map((token) => {
                const valZh = token.resolve(facts, "zh-Hant");
                const valEn = token.resolve(facts, "en");
                const pages = isEn ? token.pagesEn : token.pagesZh;

                return (
                  <tr
                    key={token.key}
                    onClick={() => setActiveToken(token)}
                    className="group cursor-pointer transition hover:bg-brass/10"
                    title={
                      isEn
                        ? `Click to edit {${token.key}}`
                        : `點擊編輯 {${token.key}}`
                    }
                  >
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-brass-deep">
                          {`{${token.key}}`}
                        </span>
                        <div className="text-xs text-ink-muted">
                          {isEn ? token.labelEn : token.labelZh}
                        </div>
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-ink">
                      <div className="line-clamp-2">{valZh}</div>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-ink">
                      <div className="line-clamp-2">{valEn}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {pages.map((p) => (
                          <span
                            key={p}
                            className="inline-block rounded bg-mist/60 px-1.5 py-0.5 font-ui text-[10px] text-ink-muted"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {activeToken && (
        <TokenPopover
          token={activeToken}
          facts={facts}
          onSaved={(updated) => {
            setFacts(updated);
            if (onFactsUpdated) onFactsUpdated(updated);
          }}
          onClose={() => setActiveToken(null)}
        />
      )}

      {showAddModal && (
        <AddTokenModal
          onClose={() => setShowAddModal(false)}
          onAdded={(updated) => {
            setFacts(updated);
            if (onFactsUpdated) onFactsUpdated(updated);
          }}
        />
      )}
    </div>
  );
}
