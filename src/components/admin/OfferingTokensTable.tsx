"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import type { OfferingFacts } from "@/lib/offering";
import {
  OFFERING_TOKENS,
  type TokenDefinition,
} from "@/lib/offering-tokens";
import { TokenPopover } from "./TokenPopover";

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
  const [search, setSearch] = useState("");

  const filteredTokens = OFFERING_TOKENS.filter((t) => {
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

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder={isEn ? "Filter tokens…" : "搜尋變數名稱…"}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs"
          />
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
                <th className="px-4 py-3 text-right font-medium">
                  {isEn ? "Action" : "操作"}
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
                    <td className="px-4 py-3 text-right">
                      <span className="text-xs text-brass-deep underline underline-offset-4 group-hover:text-ink">
                        {isEn ? "Edit" : "編輯"}
                      </span>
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
    </div>
  );
}
