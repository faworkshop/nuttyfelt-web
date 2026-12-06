"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import type { OfferingFacts } from "@/lib/offering";
import {
  extractUsedTokens,
  type TokenDefinition,
} from "@/lib/offering-tokens";
import { TokenPopover } from "./TokenPopover";

type Props = {
  texts: (string | undefined | null)[];
  facts: OfferingFacts;
  onSaved?: (updatedFacts: OfferingFacts) => void;
  title?: string;
};

export function TokenInvolvedTable({
  texts,
  facts,
  onSaved,
  title,
}: Props) {
  const locale = useLocale();
  const isEn = locale === "en";
  const [activeToken, setActiveToken] = useState<TokenDefinition | null>(null);

  const combinedText = texts.filter(Boolean).join(" ");
  const usedTokens = extractUsedTokens(combinedText);

  if (usedTokens.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 overflow-hidden rounded border border-line/70 bg-paper">
      <div className="flex items-center justify-between border-b border-line/60 bg-mist/30 px-3 py-1.5">
        <span className="font-ui text-xs font-medium text-ink">
          {title || (isEn ? "Involved Offering Tokens" : "涉及條款變數")}
        </span>
        <span className="font-ui text-[11px] text-ink-muted">
          {isEn
            ? "Click any row to edit in Offering & terms"
            : "點擊任一行可直接修改條款"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-ui text-xs">
          <thead>
            <tr className="border-b border-line/50 bg-mist/10 text-ink-muted">
              <th className="px-3 py-2 font-medium">Token</th>
              <th className="px-3 py-2 font-medium">
                {isEn ? "Value (zh)" : "數值 (中文)"}
              </th>
              <th className="px-3 py-2 font-medium">
                {isEn ? "Value (en)" : "數值 (英文)"}
              </th>
              <th className="px-3 py-2 text-right font-medium">
                {isEn ? "Action" : "操作"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/40">
            {usedTokens.map((token) => {
              const valZh = token.resolve(facts, "zh-Hant");
              const valEn = token.resolve(facts, "en");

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
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-brass-deep">
                        {`{${token.key}}`}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        ({isEn ? token.labelEn : token.labelZh})
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-ink">{valZh}</td>
                  <td className="px-3 py-2 text-ink">{valEn}</td>
                  <td className="px-3 py-2 text-right">
                    <span className="text-[11px] text-brass-deep underline underline-offset-2 group-hover:text-ink">
                      {isEn ? "Edit" : "編輯"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {activeToken && (
        <TokenPopover
          token={activeToken}
          facts={facts}
          onSaved={onSaved}
          onClose={() => setActiveToken(null)}
        />
      )}
    </div>
  );
}
