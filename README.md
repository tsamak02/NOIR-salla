# ثيم NOIR (نوار) — Salla Twilight React Theme

ثيم متجر إلكتروني فاخر مبني أصلياً على محرك **Salla Twilight React** (`@salla.sa/twilight-theme-engine` + React 19 + TanStack Start / Router + TypeScript + Tailwind CSS)، مصمم لمتاجر العطور والعود والبخور ومستحضرات التجميل والإكسسوارات والهدايا الراقية.

An editorial luxury storefront theme built natively on **Salla Twilight React**, tailored for fine perfumery, oud, incense, beauty, and boutique gift stores.

---

## المميزات الرئيسية | Key Features

- **الهوية البصرية التحريرية (Editorial Luxury Palette)**: الفحمي (`#171717`) والعاجي الدافئ (`#F6F2EB`) والرملي (`#DCD1C0`) والذهبي الهادئ (`#AA9168`) مع التزام بمعايير التباين WCAG 2.1 AA.
- **14 قسماً تحريرياً للصفحة الرئيسية (`home.noir-*`)**: الواجهة الرئيسية، التصنيفات المميزة، مميزات المتجر (أيقونة أو صورة مرفوعة أو رابط)، عروض الفلاش مع العد التنازلي الفعلي، المنتجات المميزة، الأكثر مبيعاً، أحدث المنتجات، البانر التحريري، المجموعة المميزة (Signature Collection)، مجموعات الهدايا، العلامات التجارية، آراء العملاء، المدونة، وفيديو يوتيوب بتحميل كسول (`youtube-nocookie.com`).
- **تخصيص شامل عبر `twilight.json`**: تبويبات مستقلة للهيدر (`header`) والفوتر (`footer`)، شعار مخصص للهيدر والفوتر، الألوان، الخطوط (`editorial` / `salla` / `modern`)، بطاقات المنتجات، معرض الصور (`thumbs-bottom` / `thumbs-side` / `editorial-grid`)، وإعدادات الجوال والشريط السفلي.
- **تغطية كاملة لمسارات المتجر و`HookSlots`**: الرئيسية، قوائم المنتجات الموحدة والبحث والفلاتر، صفحة المنتج، السلة والولاء والإهداء والكوبونات، الشكر، دليل التصنيفات (`/categories`)، دليل العلامات التجارية الأبجدي (`/brands`)، المدونة الكاملة (5 مسارات)، التقييمات والآراء، الولاء، الصفحات الثابتة، حساب العميل، وصفحة 404 مع فك الروابط المختصرة.
- **دعم ثنائي اللغة بالكامل**: العربية (`RTL`) والإنجليزية (`LTR`) بتطابق كامل لمفاتيح `locales/ar.json` و`locales/en.json`.

---

## المتطلبات التقنية | Requirements

- **Node.js**: `>= 20` (تم التحقق على Node `v26`)
- **pnpm**: `>= 10` (تم التحقق على pnpm `12.x`)
- **Salla CLI** (اختياري للمعاينة عبر المتصفح وربط المحرر السحابي): `@salla.sa/cli`

---

## التثبيت والتشغيل المحلي | Installation & Local Preview

### 1. تثبيت الاعتماديات | Install dependencies
```bash
pnpm install
```

### 2. ربط متجر سلة للمعاينة | Link a Salla store for local preview
لا يحتوي الثيم على بيانات أو منتجات ثابتة؛ يجلب البيانات من واجهة سلة لمتجر مربوط. يمكنك الربط بإحدى الطريقتين:

- **الطريقة الأولى (ملف بيئة محلي مستثنى من Git):**
  ```bash
  cp .env.example .env.local
  ```
  ثم ضع معرف المتجر أو دومينه داخل `.env.local`:
  ```env
  VITE_STORE_DOMAIN=<your-store-domain-or-id>
  ```
  *(للتجربة باستخدام متجر رائد التجريبي الموثق في مستندات سلة الرسمية، راجع [وثائق سلة الرسمية لربط المتجر](https://docs.salla.dev/twilight/react/local-development/link-a-store).)*

- **الطريقة الثانية (عبر رابط المتصفح بدون ملفات):**
  افتح رابط المعاينة مع معامل `?storeId=<store-id>` بعد تشغيل الخادم:
  ```text
  http://localhost:5173/ar?storeId=<your-store-id>
  http://localhost:5173/en?storeId=<your-store-id>
  ```

- **الطريقة الثالثة (عبر Salla CLI):**
  ```bash
  salla theme dev --store
  ```

### 3. تشغيل خادم التطوير | Run development server
```bash
pnpm dev
```
> ملاحظة: يستخدم المحرر المحلي داخل وضع التطوير ملف `twilight.preview.json` ومجلد `twilight-preview-assets/` للحفظ التلقائي محلياً فقط، وكلاهما مستثنى في `.gitignore` ولا يدخل في بناء الإنتاج.

---

## أوامر الفحص والبناء | Verification & Build Scripts

| الأمر / Command | الغرض / Purpose |
|---|---|
| `pnpm typecheck` | فحص أنواع TypeScript (`tsc --noEmit`) |
| `pnpm check:manifest --strict` | فحص صحة `twilight.json` بالمعيار الصارم لمتجر سلة |
| `pnpm test` | تشغيل حزمة الاختبارات الآلية (Vitest + Testing Library) |
| `pnpm build` | بناء حزم الإنتاج للعميل والخادم (`dist/client` + `dist/server`) |
| `ANALYZE=true pnpm build` | بناء الإنتاج مع تقرير تحليل الحزم (`dist/stats.html`) |

---

## التوثيق والدعم | Documentation & Publishing

- دليل التاجر بالعربية: [`docs/MERCHANT_GUIDE_AR.md`](./docs/MERCHANT_GUIDE_AR.md)
- Merchant Guide (English): [`docs/MERCHANT_GUIDE_EN.md`](./docs/MERCHANT_GUIDE_EN.md)
- قائمة الجاهزية للنشر: [`docs/MARKETPLACE_CHECKLIST.md`](./docs/MARKETPLACE_CHECKLIST.md)
- بطاقة العرض والتسويق: [`docs/MARKETPLACE_LISTING.md`](./docs/MARKETPLACE_LISTING.md)
- سجل التغييرات: [`CHANGELOG.md`](./CHANGELOG.md)

**بيانات الدعم والنشر (معتمدة):**
- المستودع: https://github.com/tsamak02/NOIR-salla
- البريد: `info@mubreq.com`
- واتساب / جوال: `0570848681` — https://wa.me/966570848681
- السعر المعتمد للإدراج: **280 ر.س**
- الحقول في [`twilight.json`](./twilight.json): `repository` / `author_email` / `support_url`

---

## الترخيص | License

مرخّص بموجب [MIT License](./LICENSE).
