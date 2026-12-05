# Offering Facts and Dynamic llms.txt Implementation Plan

## Background & Motivation
Currently, offering facts (prices, sizes, lead times, terms) were previously hardcoded in multiple places across the nuttyfelt website:
- `public/llms.txt`
- `src/lib/faq-content.ts`
- `src/lib/structured-data.ts`
- `src/app/[locale]/(site)/process/page.tsx`
- `messages/en.json` and `messages/zh-Hant.json` (Home page making time, Commission form coat sizes)

This duplication risked factual drift if one place was updated but others were missed. The goal is to centralize these facts into a single source of truth, ensuring consistency across public pages, structured data, and AI-facing summaries (`llms.txt`), and allowing the artist to manage these facts from `/admin` without code deploys.

## Scope & Phases

### Phase 1 — Centralized List & Dynamic Route (Completed)
- Created `src/lib/offering.ts` containing the centralized `OFFERING_FACTS`.
- Replaced static `public/llms.txt` with a dynamic Next.js Route Handler at `src/app/llms.txt/route.ts`.
- Derived Process page, FAQ content, and structured data (`commissionOfferJsonLd`) from the single source of truth.
- Dynamically interpolated halo sizes and making time on Home, Works, and Commission form.

### Phase 2 — Database Storage & Admin UI (Completed)
- Stored offering facts in a singleton PostgreSQL table `offering_settings` managed via Drizzle ORM.
- Added migration `drizzle/0006_smooth_colonel_america.sql`.
- Built the "Offering & terms" admin screen at `/admin/offering` with `OfferingEditorForm.tsx`.
- Enforced strict bilingual validation (both Chinese and English sides must be filled before saving).
- Added price change confirmation dialog when modifying `regularPrice` or `earlyBirdPrice`.
- On save, revalidated Next.js cache so `/llms.txt`, Process, FAQ, Home, Works, and Commission pages update immediately with no deploy.
- Added comprehensive E2E tests in `e2e/offering-facts.spec.ts`.

### Phase 3 — Artist-Managed Page Content in /admin (Future)
- Structured editors for FAQ items, Process text/photos, About text/portrait, and Halo copy.
