# Phase 12 Report — Official Demo Store Content Setup

**Date:** 2026-12-05  
**Store:** NOIR Demo Store · `54021119` · `https://demostore.salla.sa/dev-flei7aluqgazsora`  
**Verdict:** **Not complete** — content pack prepared; live catalogue upload blocked; storefront still in maintenance.

No secrets, tokens, or passwords are included in this report.

---

## 1) Connection & store check

| Check | Result |
| --- | --- |
| `.env` `VITE_STORE_DOMAIN` | Set to `54021119` (matches target) |
| `salla store list` | Lists **NOIR Demo Store** with partners email + demostore URL |
| Public storefront HTTP | `200` on store URL |
| Maintenance flag (SSR payload) | `maintenance: true` — title «المتجر قيد الصيانة» |
| Disable maintenance via code/API | **Not attempted** (requires merchant dashboard per rules) |
| Merchant API with Partners CLI token | `GET /products`, `/categories`, `/brands`, `/store/info` → **403** |
| Private apps on partner account | Disabled (`disable_private_apps`); cannot mint scoped app token here |
| Partners Portal session | Signed in; Themes list empty; Apps list empty |
| Theme code changes for content | None |

---

## 2) Created actually on the live store

| Element | Created on store? |
| --- | --- |
| Categories | No |
| Brands | No |
| Products | No |
| Offers | No |
| Blog articles | No |
| Theme home-block merchant settings | No |
| Fake buyer reviews | **Intentionally not created** |

Only prior stage artifact remains: the empty demo store itself (already created earlier).

---

## 3) Prepared but not uploaded

Location: `docs/phase-12-demo-store/`

| Element | Count | Notes |
| --- | --- | --- |
| Categories | **5** | AR/EN names + professional descriptions + images |
| Brands | **5** | Fictional houses only |
| Products | **20** | Full bilingual copy, SKU, price, image, category, brand |
| Multi-option products | **6** | Size options (ml / oud ml) |
| Out-of-stock | **3** | `quantity = 0` |
| Discounted (sale price) | **11** | Meets ≥6 requirement |
| Timed offers | **2** | Real `starts_at` / `ends_at` in `offers.json` |
| Articles | **5** | AR+EN markdown ready for Store Blog |
| Demo testimonials | **6** | Explicitly labeled `[Demo Content]` / Demo Visitor A–F |
| Home-block settings map | **14** | `theme-settings/home-blocks.json` |
| Image URLs | Pexels CDN | Sample HEAD checks returned `200`; license notes in pack |

### Product mix

- 8 EDP / Extrait  
- 4 oud / oud oil  
- 3 incense  
- 3 gift sets  
- 2 home fragrance accessories  

---

## 4) Could not create — reasons

| Item | Reason |
| --- | --- |
| Any catalogue write via CLI | Official CLI exposes only `store create|list` for stores; no product/category commands |
| Merchant API create/import | Partners session token unauthorized (403); needs app OAuth with `products.read_write` |
| OAuth app installation on demo store | Account `disable_private_apps` / private apps limit blocks this path |
| Dashboard bulk upload from this agent | Demo merchant dashboard login requires the store password set at create time (not stored in project); Computer Use Screen Recording/Accessibility not granted for Chrome automation |
| Live verification of catalogue | Storefront locked behind maintenance; no products to assert |
| YouTube block content | No real licensed video supplied — left empty on purpose |
| Real customer reviews | Policy: demo quotes only; do not fabricate buyer reviews |

---

## 5) Inventory / discount / options status (prepared data)

- **In stock:** 17 SKUs with positive quantity  
- **OOS:** `NOIR-EDP-005`, `NOIR-OUD-003`, `NOIR-INC-003`  
- **Sale prices:** 11 SKUs (e.g. EDP-001/003/005/007, OUD-001/003, INC-001/003, GFT-001/003, ACC-002)  
- **Options:** 6 parents with size value matrices in JSON/CSV  
- **Offers:** Midnight Edit Offer (15%, ~10 days) · Gift Sets Edit (12%, ~7 days)

---

## 6) Fourteen NOIR components — test readiness

| # | Component | Ready to test live? | Prepared support |
| --- | --- | --- | --- |
| 1 | Hero (3 slides) | No | 3 slide copy + images in `home-blocks.json` |
| 2 | Featured Categories | No | 5 categories pack |
| 3 | Store Features | No | 4 feature items |
| 4 | Flash Discounts | No | Sale SKUs + 2 timed offers |
| 5 | Featured Products | No | 8 suggested SKUs |
| 6 | Best Sellers | No | 6 suggested SKUs |
| 7 | New Arrivals | No | Relies on newest catalogue after upload |
| 8 | Editorial Banner | No | Banner copy + image |
| 9 | Signature Collection | No | Collection copy + SKUs |
| 10 | Gift Collections | No | 3 gift cards |
| 11 | Brands | No | 5 brands pack |
| 12 | Testimonials | Partial policy | Demo quotes file only — not fake store reviews |
| 13 | Blog | No | 5 articles |
| 14 | YouTube | Optional empty | Awaiting real video ID |

---

## 7) Issues (images / content / binding)

- **Binding:** local env correctly points at `54021119`.  
- **Maintenance:** public preview cannot show NOIR catalogue until disabled in dashboard.  
- **Images:** Pexels URLs validated for samples; merchant import may require uploading into Salla media if remote URLs are rejected.  
- **Portal theme gap:** Partners → Themes shows no theme yet, so portal “Preview theme” dashboard entry is unavailable until the theme is linked/created in the portal (separate from local repo).  
- **Content integrity:** brands/articles are original demo copy; testimonials are explicitly demo-marked.

---

## 8) Required human steps to finish Phase 12

1. Log into demo store merchant dashboard with the partners demo email + create-time password.  
2. Disable maintenance.  
3. Import/create categories → brands → products from `docs/phase-12-demo-store/import/` using Salla’s official Excel templates.  
4. Add 2 timed offers; install/publish Store Blog articles.  
5. Preview NOIR on the demo store; apply `theme-settings/home-blocks.json`.  
6. Re-check the public URL until maintenance is false and catalogue/blocks render.  
7. Only then mark Phase 12 complete.

---

## 9) Counts summary

| Metric | Prepared | Live |
| --- | --- | --- |
| Products | 20 | 0 |
| Categories | 5 | 0 |
| Brands | 5 | 0 |
| Articles | 5 | 0 |
| Demo testimonials (non-buyer) | 6 | 0 |
| Timed offers | 2 | 0 |
