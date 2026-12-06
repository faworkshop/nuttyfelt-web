"use client";

import type { OfferingFacts } from "@/lib/offering";
import { extractUsedTokens } from "@/lib/offering-tokens";
import { TokenBadge } from "./TokenPopover";

type Props = {
  text: string;
  facts: OfferingFacts;
  onSaved?: (updatedFacts: OfferingFacts) => void;
};

export function TokenTextPreview({ text, facts, onSaved }: Props) {
  const used = extractUsedTokens(text);
  if (used.length === 0) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="font-ui text-[11px] text-ink-muted">
        Tokens:
      </span>
      {used.map((token) => (
        <TokenBadge
          key={token.key}
          tokenKey={token.key}
          facts={facts}
          onSaved={onSaved}
        />
      ))}
    </div>
  );
}
