# Phase 12 — NOIR Demo Store Content Pack

Store: **NOIR Demo Store** · ID `54021119` · URL `https://demostore.salla.sa/dev-flei7aluqgazsora`

This folder prepares official demo catalogue and home-block copy for the Salla demo store. It does **not** modify NOIR theme code.

## What’s included

| Path | Contents |
| --- | --- |
| `import/categories.json` + `.csv` | 5 bilingual categories |
| `import/brands.json` + `.csv` | 5 fictional demo brands |
| `import/products.json` + `.csv` | 20 products (options, OOS, sale prices) |
| `import/offers.json` | 2 timed offers with real end dates |
| `import/testimonials-demo.json` | 6 quotes clearly marked **Demo Content** |
| `import/images.json` + `images-license.md` | Pexels CDN image map + license notes |
| `articles/*.md` + `index.json` | 5 bilingual editorial articles |
| `theme-settings/home-blocks.json` | Copy/settings map for all 14 NOIR home blocks |
| `PHASE12_REPORT.md` | Verification report (created / prepared / blocked) |

## Coverage checklist (prepared)

- Products: 20 total · 8 EDP/Extrait · 4 oud · 3 incense · 3 gift sets · 2 accessories
- Multi-option: 6 SKUs (`30/75/100 ml` or oud sizes)
- Out of stock: 3 SKUs
- Sale price: 11 SKUs (meets ≥6)
- Timed offers: 2 with future `ends_at`
- Brands: Atelier Noir, Dunes of Oud, Ivory Mist, Sable & Gold, Maison Amber
- Articles: 5 AR/EN topics as requested
- Testimonials: demo-only, no real identities
- YouTube: left empty — do not invent video IDs

## Why nothing was uploaded from this environment

Verified blockers (see `PHASE12_REPORT.md`):

1. Live storefront reports `maintenance: true` (“المتجر قيد الصيانة”). Disabling it requires the **demo store merchant dashboard** — not done programmatically.
2. `salla` CLI has `store create|list` only — **no** product/category/brand/blog write commands.
3. Official Merchant API (`https://api.salla.dev/admin/v2`) returns **403** with the Partners CLI session token.
4. Partner account has **private apps disabled** (`disable_private_apps`), so a scoped OAuth app for `products.read_write` cannot be created from this account state.
5. Partners Portal is signed in, but **no theme listing** exists yet to open “Preview theme → demo dashboard” from the portal UI.

## Upload path (official dashboard)

Use the demo store merchant dashboard (login with the demo store partner email shown by `salla store list`, e.g. `flei7aluqgazsora@email.partners`, and the password set at `salla store create`).

### A. Disable maintenance

1. Open demo store dashboard → **إعدادات المتجر** / Store settings.
2. Find **وضع الصيانة** / Maintenance mode and turn it **off**.
3. Save. Confirm the public URL no longer shows the maintenance message.

### B. Categories

1. Products → Categories → add each row from `import/categories.csv` (AR name, EN name, description, image URL).
2. Or: Products → Import/Export → import **categories** using Salla’s official Excel template; map columns from our CSV (do not delete template columns).

Help: [Import products (Help Center)](https://help.salla.sa/en/article/importing-and-updating-products/x5tfaz1nppnd7o1gkbk2vzm2) · API reference (scoped apps only): [Import Products](https://docs.salla.dev/product/import-products)

### C. Brands

1. Products → Brands → create the five brands from `import/brands.csv`.
2. Or import type **brand** via the official spreadsheet template.

### D. Products

1. Prefer **Products → Import and Export → Import new products**.
2. Download Salla’s official Excel template.
3. Transfer rows from `import/products.csv` / `products.json` into the template (keep gray columns untouched).
4. Image field = URL from the pack (Pexels). If hotlinking fails, download into the media library first.
5. For option rows (`item_type=option`), recreate size options on the parent SKU inside the template’s option columns.
6. Set quantity `0` for the three OOS SKUs; set sale price for discounted SKUs.

### E. Timed offers

1. Marketing → Special offers / Coupons (whichever the demo plan exposes).
2. Create the two offers in `import/offers.json` with the listed SKUs and end dates.

### F. Blog

1. Install **Store Blog** from the App Store if missing ([Help](https://help.salla.sa/en/article/managing-your-store-blog-on-salla/p7v3uj1wn1heoab3mjglala2)).
2. Marketing → Blog → publish the five articles from `articles/` (AR + EN fields as the editor allows).

### G. Theme home blocks (14)

After catalogue exists and NOIR is previewed on the demo store:

1. Open theme customizer / Preview theme.
2. Apply titles, images, and product picks from `theme-settings/home-blocks.json`.
3. Testimonials: do **not** seed fake buyer reviews. Keep the block on real reviews, or use only copy marked `[Demo Content]` in a non-review UI if you add merchant-authored notes.
4. YouTube: leave empty until you have a real licensed video ID.

## Verification after upload

```bash
# Binding
grep VITE_STORE_DOMAIN .env   # expect 54021119

# Public storefront (maintenance must be off)
curl -sL 'https://demostore.salla.sa/dev-flei7aluqgazsora' | rg -n 'maintenance|صيانة|NOIR|Atelier|عطور'
```

Phase 12 is complete only when the public storefront shows the catalogue and home blocks without maintenance.
