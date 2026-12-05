# Phase 3: Artist-Managed Page Content Implementation Plan

## Background & Motivation
In Phase 2, we successfully extracted "Offering Facts" into a singleton database row editable via `/admin/offering`. This solved the hardest part of content drift. However, the static copy for the Process, About, FAQ, and Halo pages—along with their images—is still hardcoded in React components and stored directly in the Git repository (e.g., `/images/about-portrait.jpg`). 

To fully empower the artist to manage their portfolio without a developer or a code deploy, we need to move these static page assets and text into the database and Cloudflare R2, manageable via Clerk admin screens.

## Scope
This phase will allow the artist to manage:
1. **FAQ**: A list of Q&A pairs (Chinese & English) that don't rely on offering facts.
2. **Process Page**: Page title, lede, and the 3 studio craftsmanship photos.
3. **About Page**: Page title, lede, body copy, and portrait photo.
4. **Halo Page**: Page title, lede, body sections, and banner image (if needed).

*Note: Navigation, layouts, and the commission form logic remain in code.*

## Proposed Solution

### 1. Database Schema (`src/db/schema.ts`)
Instead of creating a table for every single page, we will create a flexible key-value singleton table or JSON storage for page content, or specific singleton tables for each page. Given the structured requirements and to keep things typed, we will create one `page_content` table keyed by page slug.

```typescript
export const pageContent = pgTable("page_content", {
  id: varchar("id", { length: 50 }).primaryKey(), // 'faq', 'process', 'about', 'halo'
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  data: text("data").notNull(), // JSON payload specific to the page
});
```

### 2. FAQ Management (`/admin/content/faq`)
- **Data Model**: An array of objects `{ qZh, qEn, aZh, aEn, visible, order }`.
- **UI**: A drag-and-drop or sortable list editor.
- **Integration**: `src/lib/faq-content.ts` will fetch from the DB. We still append the "offering facts" answers (which are dynamically generated) to this list, or keep them separate but rendered together. *Wait, the proposal states:* "The FAQ page and the FAQ structured data use the same items. Answers that state price or policy should still pull those facts from the offering list, so they cannot drift." 
  - *Refined FAQ Logic*: We will separate "Dynamic FAQs" (generated from offering facts) from "Custom FAQs" (managed in admin). Both will be merged when rendering the FAQ page.

### 3. About Page Management (`/admin/content/about`)
- **Data Model**: `{ titleZh, titleEn, ledeZh, ledeEn, bodyZh, bodyEn, imageStorageKey }`
- **UI**: Form fields for text and a `StudioUploadClient` integration for the portrait photo (similar to `HomeHeroUpload`).
- **Integration**: `AboutContent` in `src/app/[locale]/(site)/about/page.tsx` will fetch this data and use R2 URLs for the image.

### 4. Process Page Management (`/admin/content/process`)
- **Data Model**: `{ titleZh, titleEn, ledeZh, ledeEn, image1Key, image2Key, image3Key }`
- **UI**: Form for text and 3 distinct image upload slots.
- **Integration**: `ProcessContent` will fetch text and images, rendering them alongside the dynamic offering facts sections.

### 5. Halo Page Management (`/admin/content/halo`)
- Similar to About page.

### 6. Image Uploads
We will extend the existing `src/app/api/admin/studio/upload-url/route.ts` or create specific routes (e.g., `/api/admin/content/upload-url`) to handle R2 presigned URLs for page assets. We'll use the existing `uploadFileToR2` client logic.

### 7. Cache Invalidation
Each admin save action will call `revalidatePath` for the respective page and its English counterpart.

## Implementation Steps (Completed)

1. **Step 1: Database Migration**: Added `pageContent` table to `schema.ts` and generated `0007_orange_silver_fox.sql`.
2. **Step 2: Admin Navigation**: Added `/admin/content` to `AdminShell.tsx`, `routing.ts`, and translation files (`zh-Hant.json` / `en.json`).
3. **Step 3: About Page**: Implemented `/admin/content/about` editor, studio R2 image upload endpoint, and wired up public `/about` page.
4. **Step 4: Process Page**: Implemented `/admin/content/process` editor for title, lede, and 3 craftsmanship photos, and wired up public `/process` page.
5. **Step 5: FAQ Page**: Implemented `/admin/content/faq` editor for custom Q&A items, merged with offering facts in `faq-content.ts`, and wired up public `/faq` page.
6. **Step 6: Halo Page**: Implemented `/admin/content/halo` editor for presentation text, banner, and display photos, and wired up public `/halo` page.

## Verification
- Added comprehensive E2E tests in `e2e/admin-page-content.spec.ts`.
- Verified all 18 Playwright E2E tests pass cleanly.
- `npm run typecheck`, `npm run lint`, and `npm run build` all pass with zero errors.