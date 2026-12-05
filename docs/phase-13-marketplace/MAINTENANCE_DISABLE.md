# تعطيل وضع الصيانة — NOIR Demo Store

**المتجر:** https://demostore.salla.sa/dev-flei7aluqgazsora  
**Store ID:** `54021119`  
**حالة الفحص الأخير:** `maintenance: true`

لا يمكن تعطيل الصيانة من CLI أو من توكن الشريك الحالي. المطلوب لوحة تحكم المتجر التجريبي.

## خطوات قصيرة

1. افتح لوحة التاجر: https://s.salla.sa/
2. سجّل الدخول بحساب المتجر التجريبي:
   - البريد: الظاهر في `salla store list` (مثل `flei7aluqgazsora@email.partners`)
   - كلمة المرور: التي أدخلتها عند `salla store create` (غير محفوظة في المشروع)
3. من القائمة: **إعدادات المتجر** → ابحث عن **وضع الصيانة** / Maintenance.
4. عطّل الخيار واحفظ.
5. افتح الرابط العام وتأكد اختفاء رسالة «المتجر قيد الصيانة».

بعد التأكيد، أكمل رفع محتوى `docs/phase-12-demo-store/` وفق `docs/phase-12-demo-store/README.md`.
