# 🚀 GOAI Travelpayouts Integration

**الإصدار:** 3.0 (Auto-Search + Shadow DOM Remover)  
**التاريخ:** 2025-11-13

---

## 📋 نظرة عامة

هذا المجلد يحتوي على الكود المحدّث لصفحة `flights.goaiapp.com` مع:
1. **Auto-Search**: قراءة معاملات Travelpayouts وتنفيذ البحث تلقائياً
2. **Shadow DOM Remover**: إزالة نموذج البحث من داخل iframe وshadow DOM

---

## 📁 الملفات

| الملف | الوصف | الإصدار |
| :--- | :--- | :--- |
| `flights_goaiapp_final_with_shadow_dom_remover.html` | **الملف النهائي الموصى به** | v3.0 ⭐ |
| `flights_goaiapp_upgraded_autosearch.html` | الإصدار السابق (Auto-Search فقط) | v2.0 |

---

## ✨ المميزات الجديدة (v3.0)

### 1. **قراءة معاملات Travelpayouts تلقائياً**

يقوم السكريبت بقراءة المعاملات التالية من الرابط:

| المعامل | الوصف | مثال |
| :--- | :--- | :--- |
| `origin_iata` | كود IATA لمطار المغادرة | `RUH` |
| `destination_iata` | كود IATA لمطار الوصول | `DXB` |
| `depart_date` | تاريخ المغادرة | `2025-12-01` |
| `return_date` | تاريخ العودة (اختياري) | `2025-12-05` |

**مثال على رابط:**
```
https://flights.goaiapp.com?origin_iata=RUH&destination_iata=DXB&depart_date=2025-12-01&return_date=2025-12-05
```

### 2. **تنفيذ البحث تلقائياً**

- يبحث عن زر البحث في الصفحة
- ينقر عليه تلقائياً بمجرد تحميل الصفحة
- يحاول البحث لمدة 12 ثانية كحد أقصى

### 3. **إخفاء نموذج البحث (CSS)**

عند وجود معاملات Travelpayouts:
- ✅ يُخفى نموذج البحث بواسطة CSS
- ✅ تظهر النتائج مباشرة

### 4. **🆕 إزالة نموذج البحث (Shadow DOM)**

السكريبت الجديد يقوم بـ:
- ✅ **حذف** نموذج البحث من DOM (ليس فقط إخفاءه)
- ✅ **فحص Shadow DOM** بشكل متكرر
- ✅ **MutationObserver** لمراقبة التغييرات المستمرة
- ✅ **يعمل داخل iframe** الخاص بـ Travelpayouts

**الكود:**
```javascript
(function removeGOAISearchCard() {
  console.log("GOAI: Injecting search form remover…");

  // 🔵 Function to delete elements matching selectors
  function deleteSearch(root) {
    const selectors = [
      '[data-test="search-form"]',
      '.search-form',
      '.search-form-wrapper',
      '.tpwl-search-form',
      '.tp-search-form',
      '.search-widget',
      'form[class*="search"]',
      'div[class*="search"]',
      '#search-form'
    ];
    selectors.forEach(sel => {
      root.querySelectorAll(sel).forEach(el => {
        console.log("GOAI: Removed:", sel);
        el.remove();
      });
    });
  }

  // 🔵 Scan Shadow DOM recursively
  function scanShadow(node) {
    if (!node) return;
    if (node.shadowRoot) {
      deleteSearch(node.shadowRoot);
      node.shadowRoot.childNodes.forEach(scanShadow);
    }
    node.childNodes.forEach(scanShadow);
  }

  function startRemover() {
    // 1) Apply immediately on main DOM
    deleteSearch(document);
    scanShadow(document);

    // 2) MutationObserver for continuous hiding
    const observer = new MutationObserver(() => {
      deleteSearch(document);
      scanShadow(document);
    });

    observer.observe(document, { childList: true, subtree: true });

    console.log("GOAI: Search form remover active ✔️");
  }

  // Wait for TPWL to load
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => {
      setTimeout(startRemover, 1000);
    });
  } else {
    setTimeout(startRemover, 1000);
  }
})();
```

---

## 🔧 التطبيق

### الخطوة 1: فتح محرر Travelpayouts

```
https://app.travelpayouts.com/whitelabels/web/650/code
```

### الخطوة 2: استبدال الكود بالكامل

1. احذف **جميع** المحتوى الحالي
2. انسخ محتوى `flights_goaiapp_final_with_shadow_dom_remover.html`
3. الصق الكود الجديد
4. احفظ التغييرات

### الخطوة 3: الاختبار

**اختبار 1: مستخدم عادي (بدون معاملات)**
```
https://flights.goaiapp.com
```
**النتيجة المتوقعة:** نموذج البحث يظهر بشكل طبيعي

**اختبار 2: مع معاملات Travelpayouts (auto-search)**
```
https://flights.goaiapp.com?origin_iata=RUH&destination_iata=DXB&depart_date=2025-12-01
```
**النتيجة المتوقعة:**
- ✅ نموذج البحث يختفي (CSS)
- ✅ نموذج البحث يُحذف (JavaScript)
- ✅ البحث يتم تلقائياً
- ✅ النتائج تظهر مباشرة

---

## 🧪 الاختبار المحلي

تم إنشاء صفحة اختبار محلية للتحقق من الوظيفة:

```bash
# فتح في المتصفح
file:///home/ubuntu/test_shadow_dom_remover.html
```

**نتائج الاختبار:**
- ✅ Normal DOM: تم حذف النموذج
- ✅ Shadow DOM Remover: السكريبت نشط
- ✅ MutationObserver: يعمل بشكل صحيح

---

## 📊 مقارنة الإصدارات

| الميزة | v2.0 (Auto-Search) | v3.0 (+ Shadow DOM) |
| :--- | :--- | :--- |
| **قراءة معاملات TP** | ✅ | ✅ |
| **Auto-click Search** | ✅ | ✅ |
| **إخفاء النموذج (CSS)** | ✅ | ✅ |
| **حذف النموذج (JS)** | ❌ | ✅ |
| **Shadow DOM Support** | ❌ | ✅ |
| **MutationObserver** | ❌ | ✅ |
| **iframe Support** | ⚠️ جزئي | ✅ كامل |

---

## 🔍 Selectors المستخدمة

### CSS Selectors (للإخفاء):
```css
body.goai-auto-search-active .tpwl-search-header,
body.goai-auto-search-active #searchHeader,
body.goai-auto-search-active #tpwl-search,
body.goai-auto-search-active .widget-search, 
body.goai-auto-search-active .search-form
```

### JavaScript Selectors (للحذف):
```javascript
[
  '[data-test="search-form"]',
  '.search-form',
  '.search-form-wrapper',
  '.tpwl-search-form',
  '.tp-search-form',
  '.search-widget',
  'form[class*="search"]',
  'div[class*="search"]',
  '#search-form'
]
```

---

## ⚠️ ملاحظات مهمة

### ✅ افعل:
- استخدم `flights_goaiapp_final_with_shadow_dom_remover.html` (الإصدار الأحدث)
- اختبر على Safari و Chrome
- تأكد من تعطيل Ad Blocker
- امسح الكاش بعد التحديث
- راقب Console للتأكد من عمل السكريبت

### ❌ لا تفعل:
- لا تحذف `[:embed_script:]` أو `[:cookie_policy_script:]`
- لا تعدّل سكريبتات Travelpayouts الأساسية
- لا تختبر مع Ad Blocker مفعّل

---

## 🎯 كيف يعمل Shadow DOM Remover؟

### 1. **الانتظار لتحميل TPWL**
```javascript
setTimeout(startRemover, 1000); // ينتظر ثانية واحدة
```

### 2. **فحص DOM الرئيسي**
```javascript
deleteSearch(document);
```

### 3. **فحص Shadow DOM بشكل متكرر**
```javascript
function scanShadow(node) {
  if (node.shadowRoot) {
    deleteSearch(node.shadowRoot);
    node.shadowRoot.childNodes.forEach(scanShadow);
  }
  node.childNodes.forEach(scanShadow);
}
```

### 4. **مراقبة التغييرات المستمرة**
```javascript
const observer = new MutationObserver(() => {
  deleteSearch(document);
  scanShadow(document);
});

observer.observe(document, { childList: true, subtree: true });
```

---

## 📈 الفوائد

| الفائدة | الوصف |
| :--- | :--- |
| **تجربة مستخدم أفضل** | لا يرى المستخدم نموذج البحث إطلاقاً |
| **أداء أفضل** | حذف العناصر بدلاً من إخفائها |
| **توافق كامل** | يعمل مع iframe وshadow DOM |
| **صيانة أسهل** | كود واحد يغطي جميع الحالات |

---

## 🚀 الخطوات التالية

### المرحلة 2 (مستقبلاً):
1. بناء API Proxy على Vercel
2. دمج النتائج داخل التطبيق
3. إضافة Filters و Sorting

---

## 📞 الدعم

للأسئلة أو المساعدة:
- راجع `../technical/` للوثائق الفنية الكاملة
- راجع `../ui-enhancements/` لتحسينات الواجهة

---

**تم إنشاء هذه الوثائق بواسطة:** Manus AI  
**التاريخ:** 2025-11-13  
**الإصدار:** 3.0

**جاهز للنشر! 🚀**
