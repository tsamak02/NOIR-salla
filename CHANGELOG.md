# سجل التغييرات — ثيم NOIR (نوار) | Changelog

جميع التغييرات الرسمية والمعتمدة لإصدارات ثيم **NOIR** المبني على محرك سلة **Salla Twilight React** (`@salla.sa/twilight-theme-engine`).

---

## [1.0.0] — 2026-12-04

### الإصدار الأولي الكامل (Initial Marketplace-Ready Release)

#### العربية
- **البنية والأساس التقني**:
  - بناء الثيم بالكامل على **Salla Twilight React** و**TanStack Start / Router** و**React 19** و**TypeScript** مع دعم **SSR** و**Streaming** و**Code Splitting**.
  - دعم كامل لاتجاهي الواجهة **RTL (العربية)** و**LTR (الإنجليزية)** وتنسيق العملات والأرقام والأسعار من سلة.
  - تطبيق نظام التصميم التحريري الفاخر (**Charcoal `#171717`**، **Warm Ivory `#F6F2EB`**، **Muted Gold `#AA9168`** مع ضبط تباين النصوص الصغيرة `#755E3B` لتحقيق توافق **WCAG 2.1 AA**).
- **الصفحة الرئيسية (14 قسماً تحريرياً)**:
  - `noir-hero`، `noir-featured-categories`، `noir-store-features`، `noir-flash-discounts`، `noir-featured-products`، `noir-best-sellers`، `noir-new-arrivals`، `noir-editorial-banner`، `noir-signature-collection`، `noir-gift-collections`، `noir-brands`، `noir-testimonials`، `noir-blog`، `noir-youtube` (بنظام Lazy Facade ومنصة `youtube-nocookie.com`).
- **صفحات المتجر والرحلة الكاملة للعميل**:
  - توحيد **9 مسارات لقوائم المنتجات** عبر `ProductListPage` و`ProductListSkeleton` (التصنيفات، البحث، العلامات التجارية، الوسوم، العروض، الأحدث، الأكثر مبيعاً، وكل المنتجات) مع فلاتر سطح المكتب ودرج الفلاتر للجوال والفرز والتحميل التدريجي.
  - صفحة **تفاصيل المنتج** (`ProductPage`) مع معرض صور مرن (`bottom` أو `thumbs-side` في سطح المكتب)، تكبير الصور، نافذة `NoirLightbox`، مواصفات العطر، متغيرات وخيارات سلة الرسمية، جدول المقاسات، المفضلة، الطلب السريع، والمنتجات المشابهة.
  - صفحات **السلة** (`CartPage` + شريط الشحن المجاني التفاعلي والكوبونات والإهداء والولاء)، **صفحة الشكر**، **دليل التصنيفات** (`/categories`)، **دليل العلامات التجارية** (`/brands`) مع التجميع الأبجدي العربي/اللاتيني، **المدونة والمقالات** (5 مسارات كاملة)، **آراء العملاء** (`/testimonials`)، **تقييمات المتجر** (`/reviews`)، **نقاط الولاء** (`/loyalty`)، **الصفحات الثابتة**، **حساب العميل والطلبات والمحفظة والمفضلة والإشعارات**، و**صفحة 404** مع فك الروابط المختصرة وبحث فوري.
- **التخصيص والترجمة (`twilight.json` & `locales/`)**:
  - توفير **65+ خيار تخصيص** ضمن `twilight.json` (الألوان، الخطوط، الهيدر، البطاقات، صفحات القوائم، صفحة المنتج، الفوتر، وإعدادات الجوال) مجتازةً فحص `twilight-check-manifest --strict` دون أي أخطاء أو تحذيرات.
  - تغطية كاملة لملفي الترجمة `locales/ar.json` و`locales/en.json` مع اختبارات تطابق آلية.
- **الجودة والأمان والأداء**:
  - تعقيم كافة مدخلات HTML عبر `stripUnsafeHtml` وتعقيم ألوان CSS في `buildNoirThemeStyles`.
  - إضافة أبعاد الصور الصريحة (`width`/`height`) لتفادي انزياح التخطيط (CLS) وفصل الحزم الكسولة لإبقاء أكبر حزمة عميل دون 500 KB (`496.56 kB` خام / `155.33 kB` مضغوطة gzip، وإجمالي أصول العميل المضغوطة `519 KB`).

---

#### English
- **Core Architecture**:
  - Built natively on **Salla Twilight React**, **TanStack Start / Router**, **React 19**, and **TypeScript** with full SSR, streaming hydration, and route-level code splitting.
  - Full **RTL (Arabic)** and **LTR (English)** support with localized currency, date, and number formatting.
  - Luxury editorial visual system (**Charcoal `#171717`**, **Warm Ivory `#F6F2EB`**, **Muted Gold `#AA9168`** with WCAG 2.1 AA small-text contrast refinement `#755E3B`).
- **Home Page (14 Editorial Sections)**:
  - `noir-hero`, `noir-featured-categories`, `noir-store-features`, `noir-flash-discounts`, `noir-featured-products`, `noir-best-sellers`, `noir-new-arrivals`, `noir-editorial-banner`, `noir-signature-collection`, `noir-gift-collections`, `noir-brands`, `noir-testimonials`, `noir-blog`, and `noir-youtube` (lazy facade with `youtube-nocookie.com`).
- **Complete Storefront Journey & Pages**:
  - Unified `ProductListPage` + `ProductListSkeleton` powering all **9 product listing routes** (categories, search, brands, tags, offers, latest, best-sellers, and all products) with desktop sidebar filters, mobile filter drawer, sorting, and infinite pagination.
  - **Product Detail Page** (`ProductPage`) featuring bottom and side-thumbnail gallery layouts, image zoom, `NoirLightbox`, fragrance specifications, official Salla product options/variants, size guide, wishlist, quick buy, and related products.
  - **Cart** (`CartPage` with interactive free-shipping bar, coupons, gifting, and loyalty), **Thank You**, **Categories Directory** (`/categories`), **Brands Index** (`/brands`) with Arabic/Latin alphabetical grouping, **Blog** (all 5 routes), **Testimonials**, **Store Reviews**, **Loyalty Program**, **Custom Static Pages**, **Customer Account Suite**, and **404 Page** with Salla short-link resolution and store search.
- **Customization & Localization (`twilight.json` & `locales/`)**:
  - **65+ theme settings** validated with `twilight-check-manifest --strict` (0 errors, 0 warnings), covering brand palette, typography presets, header/footer layouts, card styles, listing grids, product page toggles, and mobile density/navigation.
  - Full key parity between `locales/ar.json` and `locales/en.json`.
- **Quality, Security & Bundle Optimization**:
  - All rich HTML descriptions sanitized with `stripUnsafeHtml`; custom color values validated in `buildNoirThemeStyles`.
  - Explicit `width`/`height` attributes across store images and lazy-loaded routes keeping the largest client chunk at `496.56 kB` (`155.33 kB` gzip) and compressed client assets at `519 KB`.
