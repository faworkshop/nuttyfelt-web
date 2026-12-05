# Offering Facts and Dynamic llms.txt Implementation Plan

## Background & Motivation
Currently, offering facts (prices, sizes, lead times, terms) are hardcoded in multiple places across the nuttyfelt website:
- `public/llms.txt`
- `src/lib/faq-content.ts`
- `src/lib/structured-data.ts`
- `src/app/[locale]/(site)/process/page.tsx`
- `messages/en.json` and `messages/zh-Hant.json` (Home page making time, Commission form coat sizes)

This duplication risks factual drift if one place is updated but others are missed. The goal is to centralize these facts into a single source of truth, ensuring consistency across public pages, structured data, and AI-facing summaries (`llms.txt`).

## Scope & Impact
This plan covers **Phase 1** of the proposed changes:
- Creating a single shared list of offering facts in the repository.
- Generating `/llms.txt` dynamically from this list.
- Updating the Process page, FAQ, structured data, Home page, and Commission form to read from this shared list.
- Removing the static `public/llms.txt`.

This phase does not include building the `/admin` UI for editing these facts (Phase 2) or other page content (Phase 3).

## Proposed Solution

### 1. Centralized Offering Facts (`src/lib/offering.ts`)
Create a new module `src/lib/offering.ts` containing the structured offering facts as defined in the proposal. This will include prices, sizes, inclusions, exclusions, timing, deposit, delivery, and payment details, with English and Traditional Chinese translations where applicable.

### 2. Dynamic `/llms.txt` Route (`src/app/llms.txt/route.ts`)
Create a Next.js Route Handler at `src/app/llms.txt/route.ts` that generates the `llms.txt` content dynamically using the data from `src/lib/offering.ts`.
- Delete the static `public/llms.txt` file.
- Ensure the route is accessible at the root `/llms.txt` (outside the `[locale]` prefix).

### 3. Update Process Page (`src/app/[locale]/(site)/process/page.tsx`)
Refactor the Process page to dynamically render prices, sizes, inclusions, exclusions, and timing using the data from `src/lib/offering.ts` instead of hardcoded strings.

### 4. Update FAQ Content (`src/lib/faq-content.ts`)
Refactor `src/lib/faq-content.ts` to dynamically generate the FAQ answers by interpolating values from `src/lib/offering.ts`.

### 5. Update Structured Data (`src/lib/structured-data.ts`)
Update `commissionOfferJsonLd` to use the prices from `src/lib/offering.ts` (replacing the current `OFFER` constant in `src/lib/site.ts`).

### 6. Update Translations (`messages/en.json`, `messages/zh-Hant.json`)
- Update the Home page making time (`home.capacity`) to use the value from `src/lib/offering.ts` or pass it as a variable to the translation string.
- Update the Commission form coat size labels (`commission.coatShort`, `commission.coatLong`) to interpolate the sizes from `src/lib/offering.ts`.
- *Alternative:* Since `next-intl` supports variables, we can pass the dynamic values (e.g., `{shortHairSize}`) to the translation strings in the components.

### 7. Consistency Checks
Add a simple unit test or build-time check to ensure that the prices and key facts in `src/lib/offering.ts` are valid and consistent.

## Alternatives Considered
- **Standalone Script:** A script that rewrites `public/llms.txt` on every copy change. This was rejected because it relies on manual execution or complex build steps, and would become stale once Phase 2 (admin editing) is implemented.
- **CMS Integration:** Moving everything to a headless CMS immediately. This was rejected as it falls outside the scope of the current bespoke admin portal and adds unnecessary complexity.

## Phased Implementation Plan

1. **Step 1:** Create `src/lib/offering.ts` with the centralized facts.
2. **Step 2:** Create `src/app/llms.txt/route.ts` and delete `public/llms.txt`.
3. **Step 3:** Update `src/lib/structured-data.ts` and `src/lib/site.ts` to use the new offering facts.
4. **Step 4:** Refactor `src/lib/faq-content.ts` to use the new offering facts.
5. **Step 5:** Refactor `src/app/[locale]/(site)/process/page.tsx` to use the new offering facts.
6. **Step 6:** Update `messages/*.json` and the respective components (`src/app/[locale]/(site)/page.tsx`, `src/components/CommissionForm.tsx`) to use dynamic variables for sizes and making time.

## Verification
- Verify `/llms.txt` returns the correct plain text content.
- Verify the Process page renders correctly in both English and Traditional Chinese.
- Verify the FAQ page renders correctly in both languages.
- Verify the structured data (JSON-LD) contains the correct prices.
- Verify the Home page and Commission form display the correct dynamic values.
- Run `npm run build` to ensure no type errors or build failures.

## Migration & Rollback
- **Migration:** No database migration is required for Phase 1.
- **Rollback:** Revert the git commit. The static `public/llms.txt` will be restored, and the hardcoded values will be reinstated.