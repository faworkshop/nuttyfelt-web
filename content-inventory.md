# Content inventory

What each public page shows today: static copy vs CMS/DB, and which photos are needed. Also the commission form field reference.

Related: [core-functions.md](core-functions.md), [ui-ux.md](ui-ux.md).

## Static vs dynamic

| Page | Path | Copy | Images | Admin |
| --- | --- | --- | --- | --- |
| Home | `/` · `/en` | Static (`messages`) | **Dynamic** hero + featured works | Hero on Works & Home; featured works |
| Works index | `/works` | Static shell | **Dynamic** works list | Works CMS |
| Work detail | `/works/[id]` | Titles/captions from DB | **Dynamic** work images | Works CMS |
| The halo | `/halo` | Static (`messages`) | **Placeholder only** (no CMS yet) | — |
| Process | `/process` | Static (hardcoded + messages) | None | — |
| About | `/about` | Static (hardcoded + messages) | **Placeholder only** | — |
| FAQ | `/faq` | Static (`src/lib/faq-content.ts`) | None | — |
| Commission | `/commission` | Static intro + form UI | Client uploads (private R2) | Commissions queue |

**Dynamic** = Neon + R2 studio assets, editable in admin.  
**Static** = code / `messages/*.json` (deploy to change).  
**Placeholder** = CSS `halo-ring` frame until a real photo is wired.

---

## Image requirements (marketing)

Studio images only (JPEG / PNG / WebP, max **15 MB**). Never use client commission uploads on marketing pages.

### Home hero (admin · Works & Home)

| | |
| --- | --- |
| Role | Full-bleed first viewport on Home |
| Suggested size | **2400×1350 px (16:9)** |
| Notes | Keep subject centered; sides crop on tall phones. Independent of works photos. |
| Fallback | If unset → first featured work’s cover, else placeholder |

### Work images (admin · each work)

| | |
| --- | --- |
| Role | Cover (cards, featured home), gallery on detail |
| Frame on site | **4:5** portrait (`aspect-[4/5]`; detail primary also ~3:4 on md) |
| Suggested size | **1600×2000 px (4:5)** |
| Notes | First image = cover. Multiple images OK. |

### The halo page — required photos (not CMS yet)

Today the page has **no real image**; only a placeholder ring. To match [ui-ux.md](ui-ux.md), plan for:

| Slot | Purpose | Suggested size | Status |
| --- | --- | --- | --- |
| Hero (full-bleed / near full-bleed) | Signature piece with **halo edge visible** | **2400×1350 (16:9)** or tall crop **1600×2000 (4:5)** if framing like Home secondary | Missing |
| Optional detail | Stand and/or wax in context | **1600×2000 (4:5)** | Missing |

Until those exist, `/halo` is copy-only under the placeholder.

### About page

| Slot | Purpose | Suggested size | Status |
| --- | --- | --- | --- |
| Side photo | Calm studio / finished piece | **1600×2000 (4:5)** | Placeholder |

### Home “Halo” section (below fold)

| Slot | Purpose | Suggested size | Status |
| --- | --- | --- | --- |
| Secondary photo | Halo / stand context next to short copy | **1600×2000 (4:5)** | Placeholder |

### Brand (static files)

| Asset | Path | Notes |
| --- | --- | --- |
| Logo | `/public/brand/nuttyfelt-logo.png` | Header, Home hero wordmark, footer |
| Mark | `/public/brand/nuttyfelt-mark.png` | Circular emblem only (512²) |
| Favicon | `src/app/favicon.ico` | 16 / 32 / 48 ICO from mark |
| App icon | `src/app/icon.png` | 32² PNG mark |
| Apple touch | `src/app/apple-icon.png` | 180² on paper `#F5F0E6` |
| PWA-ish | `/public/brand/icon-192.png`, `icon-512.png` | Optional larger marks |

---

## Commission form

Path: `/commission` · `/en/commission`  
API: `POST /api/commission` (+ `POST /api/commission/upload-url` for photos)  
Store: `commission_requests` + `commission_files` (private R2 under `commissions/`)

4-step wizard. Client reference photos stay private — never on Works / Home / Halo.

### Step 1 — Contact

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Email | email | Yes | |
| Display name | text | Yes | 稱呼 |
| Instagram | text | No | Optional |
| WhatsApp | text | No | Optional |
| Location | select `hk` / `other` | Yes | |
| Country | text | Yes if location = `other` | Hidden when HK |

### Step 2 — Cat

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Cat name | text | Yes | |
| Coat length | select `short` / `long` | Yes | Maps to 13 cm / 15 cm halo |
| Features | textarea | Yes | What to preserve |
| How found | select | No | ig / threads / friend / other |
| Sex / breed | text | No | |
| Hope date | text | No | |
| Stories | textarea | No | |

### Step 3 — Photos

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| Basic-angle originals | file[] | Yes (≥1) | Max 10 · 100 MB each · jpeg/png/webp/heic/heif/gif |
| Extra (best front + markings) | file[] | No | Same limits |

Guidance: front, eye close-up, left, right, back, 45°, top, low angle; natural light; originals; no filters.

### Step 4 — Confirm

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Living status | select `with` / `passed` / `skip` | No | **Never published** |
| Agree process / terms | checkbox | Yes | Links to `/process` |
| Agree handmade likeness | checkbox | Yes | |
| Publicity | radio `tag` / `no-tag` | Yes | Required to accept an order |

### After submit

- Confirmation UI + reference number  
- Email to client + studio notify (Resend)  
- Admin: `/admin/commissions`

---

## Quick “what still needs photos”

1. **Home hero** — upload in admin (done when set)  
2. **Works** — per-work studio photos (CMS)  
3. **Halo page hero** (+ optional detail) — still placeholders  
4. **About** side image — still placeholder  
5. **Home Halo section** side image — still placeholder  
