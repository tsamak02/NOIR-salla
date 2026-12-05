# NOIR Theme — Merchant Configuration & Operations Guide

Welcome to the official merchant guide for the **NOIR** storefront theme built on **Salla Twilight React**. Use this guide to configure and refine every aspect of your storefront through the Salla Theme Customizer.

---

## 1. Installation & Activation
1. Open your **Salla Merchant Dashboard → Store Design (Theme Store)**.
2. Locate and install **NOIR**, click **Customize** to preview adjustments safely before publishing, or **Activate** to set it live.
3. Configure supported store languages (**Arabic / English**) and currencies in **Store Settings → Languages & Currencies** so language/currency switchers operate automatically.

---

## 2. Brand Identity, Colors & Typography
Under **Visual Identity & Design System — NOIR**:
- **Color Tokens**:
  - `noir_primary_color` (**Charcoal `#171717`**): Primary headings, borders, and dark editorial surfaces.
  - `noir_secondary_color` (**Muted Gold `#AA9168`**): Subtle accents, eyebrows, and active indicators.
  - `noir_bg_color` (`#FFFFFF`) & `noir_surface_color` (**Warm Ivory `#F6F2EB`**): Store canvas and editorial card surfaces.
  - `noir_text_color`, `noir_button_bg_color`, and `noir_button_text_color`: Body typography and primary CTA buttons.
- **Typography Presets (`noir_typography_preset`)**:
  - `editorial`: Luxury serif headings paired with clean Arabic/Latin body typography (recommended for fragrance & oud).
  - `salla`: Uses the store's Salla dashboard font (`--font-main`) exclusively.
  - `modern`: Contemporary geometric sans-serif styling.
- **Global Breadcrumbs (`is_breadcrumbs_enabled`)**: Toggle sitewide breadcrumb navigation on or off.

---

## 3. Header, Navigation, Important Links & Announcement Bar
> **Where do I customize the Header, Footer & Logo?** The Header and Footer are **not** Home Page blocks. Customize them under the **Theme Settings** palette icon in the Theme Editor, where each has its own independent tab:
> - **Header (`header`)** — Layout, Logo, Menu, Switchers, and Announcement Bar
> - **Footer (`footer`)** — Layout, Dark/Light mode, Logo, About Text, Links, and Payments

Under the **Header** group:
- **Layout (`header_layout`)**:
  - `centered`: Centered store logo above a refined editorial nav bar.
  - `classic`: Side-aligned logo with inline navigation and actions.
  - `minimal`: Streamlined single-bar header for maximum minimalism.
- **Logo & Sticky Behavior**: Adjust `header_logo_position` (`auto`, `start`, `center`), `header_logo_size` (`sm`, `md`, `lg`), and `header_is_sticky`.
- **Custom Header Logo**:
  - `header_logo_image`: Upload a dedicated header logo image (PNG / SVG / WebP) from your device.
  - `header_logo_url`: Paste a direct logo URL (`https://...`) when not uploading a file.
  - Priority: uploaded image → pasted URL → default Salla Store Dashboard logo.
- **Announcement Bar**: Enable `header_show_announcement` to render active Salla announcements and optionally supply fallback copy via `header_announcement_fallback`.
- **Utilities & Important Links**: Individually toggle `header_show_search`, `header_show_account`, `header_show_wishlist`, `header_show_cart`, and `header_show_switchers`, and toggle top utility links with `important_links`.

---

## 4. Home Page Customization (14 Editorial Sections)
Add, reorder, or hide any of the 14 NOIR home components:
1. `home.noir-hero` — Desktop & dedicated mobile hero imagery, eyebrow, heading, description, dual CTAs, height, and `overlay_opacity`.
2. `home.noir-featured-categories` — Selected or auto-filled category grid/circles (`auto_fill_categories`, `layout_style`).
3. `home.noir-store-features` — Configurable trust/service pillars with Salla icons, uploaded images (`icon_image`), or icon URLs (`icon_url`).
4. `home.noir-flash-discounts` — Highlighted promotional product offers.
5. `home.noir-featured-products` — Curated products in grid or slider (`view_style`).
6. `home.noir-best-sellers` — Automated store best-sellers or manually curated picks (`source_mode`).
7. `home.noir-new-arrivals` — Latest catalog additions in grid or carousel layout.
8. `home.noir-editorial-banner` — Full editorial showcase with reversible `text_direction`.
9. `home.noir-signature-collection` — Flagship hero visual paired with a curated product showcase.
10. `home.noir-gift-collections` — Seasonal & gift-set image cards with independent mobile image support.
11. `home.noir-brands` — Brand houses showcase.
12. `home.noir-testimonials` — Store and product customer testimonials.
13. `home.noir-blog` — Latest journal/editorial posts directly on the storefront home page.
14. `home.noir-youtube` — Privacy-enhanced (`youtube-nocookie.com`) lazy-loaded video facade that preserves Core Web Vitals.

---

## 5. Product Cards, Listings & Filters
- **Product Card Controls**: Choose `product_card_style` (`editorial`, `minimal`, `image-focus`, `compact`), card orientation (`vertical`, `horizontal`), image aspect ratio (`portrait`, `square`, `landscape`, `auto`), text alignment (`start`, `center`), secondary hover image (`product_card_show_hover_image`), and visibility toggles for brand, old price, discount badge, rating, options hint, add button, and out-of-stock notification.
- **Product Listing Pages**: Control `product_index_show_breadcrumbs`, desktop column count (`3` or `4` via `product_list_columns`), `product_list_show_filters`, and `product_list_show_description`.

---

## 6. Product Detail Page & Gallery
Under **Product Page** settings:
- **Gallery Layout (`product_gallery_layout`)**: Choose `thumbs-bottom`, `thumbs-side` (vertical desktop thumbnail rail), or `editorial-grid`.
- **Image Fit & Zoom**: Configure `slider_background_size` (`contain` or `cover`) and `imageZoom`.
- **Metadata & Conversion Controls**: Independently toggle `product_show_breadcrumbs`, `product_show_brand`, `product_show_rating`, `product_show_sku`, `product_show_share`, `product_show_quick_buy`, `product_show_fragrance_specs`, `product_options_collapsible`, `sticky_add_to_cart`, `show_tags`, and `product_show_related`.

---

## 7. Footer, Verification Badges & Payments
Under the **Footer** group:
- Select `footer_layout` (`editorial`, `columns`, `centered`) and `footer_is_dark` (dark charcoal or light ivory footer).
- **Custom Footer Logo**: Toggle `footer_show_logo`, upload a custom footer logo via `footer_logo_image` (ideal for a light logo on dark footer backgrounds), or set `footer_logo_url`. Falls back to the Salla Store Dashboard logo.
- Customize `footer_about_text` and toggle `footer_show_links`, `footer_show_contacts`, `footer_show_social`, `footer_show_payments`, and `footer_show_apps`.
- Official Salla store verification badges (Saudi Business Center / VAT certificate) render automatically when active in your Salla store settings.

---

## 8. Mobile Experience, Bottom Bar & Spacing Density
Under **Mobile Settings**:
- **Bottom Navigation Bar (`mobile_bottom_bar_enabled`)**: Toggle the fixed mobile navigation bar and choose up to 5 shortcuts (`home`, `categories`, `search`, `wishlist`, `account`).
- **Add-to-Cart Feedback (`enable_add_product_toast`)**: Enable/disable instant toast confirmation.
- **Section Density (`mobile_spacing_density`)**: Choose `compact`, `comfortable` (default), or `spacious`.
- **Mobile Grid Columns (`mobile_product_columns`)**: Switch between `2` columns (default) and `1` large editorial column.

---

## 9. Multilingual & Localization Support
- Full key-by-key parity across `locales/ar.json` (RTL) and `locales/en.json` (LTR).
- Direction-aware spacing, drawer alignment, slider controls, and alphabetical brand index grouping automatically adapt between Arabic and English.

---

## 10. Recommended Image Sizes & Best Practices
| Placement | Recommended Size | Preferred Format | Notes |
|-----------|------------------|------------------|-------|
| Hero Banner (Desktop) | `1920 × 1080` px | WebP / JPEG | Landscape framing with balanced contrast behind text |
| Hero Banner (Mobile) | `900 × 1200` px | WebP / JPEG | Dedicated portrait visual avoids cropping bottle focal points |
| Product Photos | `1000 × 1250` px (`4:5`) or `900 × 1200` (`3:4`) | WebP / PNG | Consistent ratios across products yield an editorial grid |
| Store Logo | `320 × 100` px | SVG / Transparent PNG | Verify visual contrast against your chosen header background |
| Category Header Banner | `1600 × 520` px | WebP / JPEG | Avoid baking dense text directly into banner graphics |
