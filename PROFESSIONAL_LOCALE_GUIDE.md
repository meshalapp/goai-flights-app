# 🌍 **دليل الانتقال الاحترافي للغة والعملة**

## 🎯 **المفهوم: نفس احترافية نقل البيانات**

### **قبل (عادي):**
```
التطبيق → يرسل بيانات → الموقع يستقبل → ✅ يعمل

التطبيق → يرسل لغة وعملة → الموقع ??? → ❌ لا يطبق
```

### **بعد (احترافي):**
```
التطبيق → يرسل كل شيء → الموقع يستقبل بذكاء → ✅ يطبق تلقائياً
  ├─ مطارات ✅
  ├─ تواريخ ✅
  ├─ ركاب ✅
  ├─ لغة ✅ (جديد!)
  └─ عملة ✅ (جديد!)
```

---

## 🚀 **النظام الجديد: 4 مديرين محترفين**

### **1️⃣ LocaleManager - مدير اللغة والعملة**
```javascript
class LocaleManager {
  parseParams()      // يقرأ اللغة والعملة من URL
  setLanguage(lang)  // يطبق اللغة على كل الصفحة
  setCurrency(curr)  // يتحقق من العملة المدعومة
  applyLanguage()    // يحدث UI بالكامل (RTL/LTR)
}
```

**ما يفعله:**
- ✅ يقرأ `?lang=ar&currency=SAR` من الرابط
- ✅ يطبق RTL تلقائياً للعربية
- ✅ يحول النصوص بالكامل
- ✅ يتحقق من العملة المدعومة

### **2️⃣ SearchParamsManager - مدير المعاملات**
```javascript
class SearchParamsManager {
  get(keys, default)      // يقرأ المعاملات بذكاء
  buildSearchParams()     // يبني معاملات البحث الكاملة
  cleanParams()           // ينظف المعاملات الفارغة
}
```

**ما يفعله:**
- ✅ يقرأ `origin_iata` أو `origin` (مرن)
- ✅ يضيف اللغة والعملة تلقائياً
- ✅ ينظف المعاملات الفارغة

### **3️⃣ IframeManager - مدير الإطار**
```javascript
class IframeManager {
  load(params)           // يحمل النتائج
  setupEventHandlers()   // يراقب التحميل
  hideLoading()          // يخفي شاشة التحميل
  notifyApp(event)       // يرسل إشعارات للتطبيق
}
```

**ما يفعله:**
- ✅ يحمل iframe بالمعاملات الصحيحة
- ✅ يراقب التحميل ويتعامل مع الأخطاء
- ✅ يرسل إشعارات للتطبيق React Native

### **4️⃣ AnalyticsManager - مدير التحليلات**
```javascript
class AnalyticsManager {
  track(event, data)  // يتتبع الأحداث
}
```

**ما يفعله:**
- ✅ يتتبع كل تغيير في اللغة/العملة
- ✅ يرسل للتحليلات (Google Analytics)
- ✅ يرسل للتطبيق React Native

---

## 📊 **تدفق البيانات الاحترافي**

### **السيناريو الكامل:**

```
1. المستخدم في التطبيق:
   └─ يختار: من الرياض → إلى جدة
   └─ التاريخ: 2025-12-15
   └─ الركاب: 2 بالغين + طفل
   └─ اللغة: عربي 🇸🇦
   └─ العملة: ريال سعودي (SAR)

2. التطبيق يبني الرابط:
   https://flights.goaiapp.com?
     origin_iata=RUH&
     destination_iata=JED&
     depart_date=2025-12-15&
     adults=2&
     children=1&
     infants=0&
     lang=ar&              ← اللغة
     currency=SAR          ← العملة

3. الموقع يستقبل:
   ┌─────────────────────────────────────┐
   │ LocaleManager.parseParams()         │
   │  ├─ يقرأ lang=ar                   │
   │  ├─ يطبق RTL على الصفحة           │
   │  ├─ يحول جميع النصوص للعربية       │
   │  ├─ يقرأ currency=SAR              │
   │  └─ يتحقق أنها مدعومة ✅           │
   └─────────────────────────────────────┘

4. الموقع يطبق:
   ┌─────────────────────────────────────┐
   │ شاشة التحميل:                       │
   │  "جارِ تحميل النتائج..."           │
   │  🇸🇦 العربية | 💰 ر.س              │
   └─────────────────────────────────────┘
   
   ┌─────────────────────────────────────┐
   │ يرسل لـ Travelpayouts:              │
   │  locale=ar                          │
   │  currency=SAR                       │
   │  + باقي المعاملات                   │
   └─────────────────────────────────────┘

5. النتائج تظهر:
   ✅ باللغة العربية
   ✅ بالريال السعودي
   ✅ RTL (من اليمين لليسار)
   ✅ كل شيء متناسق
```

---

## 🎨 **المميزات المرئية الجديدة**

### **1. شاشة تحميل ذكية:**
```
┌─────────────────────────────┐
│                             │
│         [ Spinner ]         │
│                             │
│   جارِ تحميل النتائج...    │
│                             │
│  🇸🇦 العربية  💰 ر.س       │
│                             │
└─────────────────────────────┘
```

### **2. مؤشر اللغة والعملة:**
```
┌──────────────────┐
│ 🌐 AR │ 💰 SAR   │
└──────────────────┘
(يظهر 5 ثوانٍ ثم يختفي)
```

### **3. شريط Attribution متعدد اللغات:**
```
عربي:
"مدعوم من Travelpayouts | حجز آمن | أفضل سعر مضمون"

English:
"Powered by Travelpayouts | Secure Booking | Best Price Guarantee"
```

---

## 🔧 **التطبيق العملي**

### **الخطوة 1: استبدل ملف الموقع**
```bash
# استخدم الملف الجديد
cp website/professional-index.html flights.goaiapp.com/index.html
```

### **الخطوة 2: اختبر جميع السيناريوهات**

#### **سيناريو 1: عربي + SAR**
```
https://flights.goaiapp.com?origin_iata=RUH&destination_iata=JED&date=2025-12-15&adults=1&lang=ar&currency=SAR

توقع:
✅ الصفحة RTL (من اليمين)
✅ النصوص بالعربية
✅ الأسعار بالريال السعودي
✅ المؤشر يظهر: 🇸🇦 AR | 💰 SAR
```

#### **سيناريو 2: إنجليزي + USD**
```
https://flights.goaiapp.com?origin_iata=JFK&destination_iata=LAX&date=2025-12-20&adults=2&lang=en&currency=USD

توقع:
✅ الصفحة LTR (من اليسار)
✅ النصوص بالإنجليزية
✅ الأسعار بالدولار
✅ المؤشر يظهر: 🇬🇧 EN | 💰 USD
```

#### **سيناريو 3: عملة غير مدعومة**
```
https://flights.goaiapp.com?...&lang=ar&currency=EGP

ماذا يحدث:
⚠️ EGP ليست مدعومة من Travelpayouts
✅ النظام يستخدم SAR تلقائياً
✅ رسالة في Console: "Currency EGP not supported, using SAR"
📱 التطبيق يحول الأسعار لـ EGP عبر CurrencyFixer
```

---

## 📱 **التكامل مع React Native**

### **الرسائل المرسلة للتطبيق:**

```javascript
// 1. عند التحميل
{
  type: 'GOAI_EVENT',
  event: 'loaded',
  locale: {
    language: 'ar',
    currency: 'SAR'
  },
  timestamp: 1699876543210
}

// 2. عند تتبع حدث
{
  type: 'ANALYTICS',
  event: 'page_view',
  data: {
    language: 'ar',
    currency: 'SAR',
    origin: 'RUH',
    destination: 'JED'
  },
  timestamp: 1699876543210
}

// 3. رسائل من Travelpayouts
{
  type: 'GOAI_EVENT',
  event: 'travelpayouts_message',
  data: { /* من iframe */ }
}
```

### **كيف يستقبلها التطبيق:**

```typescript
// في ProSearchResults.tsx أو ProWebView.tsx
const handleMessage = (event: any) => {
  const data = JSON.parse(event.nativeEvent.data);
  
  if (data.type === 'GOAI_EVENT') {
    console.log('Event from website:', data.event);
    
    if (data.event === 'loaded') {
      console.log('Results loaded with locale:', data.locale);
      // يمكنك تحديث UI التطبيق هنا
    }
  }
  
  if (data.type === 'ANALYTICS') {
    // أرسل للتحليلات
    analytics.track(data.event, data.data);
  }
};

<WebView
  onMessage={handleMessage}
  // ... باقي الخصائص
/>
```

---

## 🌐 **اللغات المدعومة**

```javascript
const SUPPORTED_LANGUAGES = {
  'ar': '🇸🇦 العربية (RTL)',
  'en': '🇬🇧 English (LTR)',
  'es': '🇪🇸 Español (LTR)',
  'fr': '🇫🇷 Français (LTR)'
};
```

**إضافة لغة جديدة:**
```javascript
// في professional-index.html
'de': {
  name: 'Deutsch',
  dir: 'ltr',
  locale: 'de',
  flag: '🇩🇪',
  translations: {
    loading: 'Ergebnisse werden geladen...',
    // ... باقي الترجمات
  }
}
```

---

## 💰 **العملات المدعومة**

```javascript
// من Travelpayouts الرسمي
const SUPPORTED = [
  'SAR', // ريال سعودي
  'USD', // دولار أمريكي
  'EUR', // يورو
  'AED', // درهم إماراتي
  'GBP', // جنيه إسترليني
  'RUB', // روبل روسي
  'THB', // بات تايلندي
  'KWD', // دينار كويتي
  'QAR', // ريال قطري
  'OMR', // ريال عماني
  'BHD'  // دينار بحريني
];
```

---

## 🎯 **النتيجة النهائية**

### **ما حققناه:**

```
✅ انتقال سلس للغة (كما تنتقل المطارات والتواريخ)
✅ انتقال تلقائي للعملة (مع التحقق من الدعم)
✅ تطبيق RTL/LTR تلقائياً
✅ ترجمة كاملة للواجهة
✅ مؤشرات مرئية للغة والعملة
✅ إشعارات للتطبيق React Native
✅ تتبع تحليلات شامل
✅ معالجة أخطاء احترافية
```

### **المقارنة:**

| الميزة | قبل (عادي) | بعد (احترافي) |
|--------|-------------|----------------|
| نقل اللغة | يدوي/غير موثوق | ✅ تلقائي وذكي |
| نقل العملة | لا يعمل | ✅ مع تحقق من الدعم |
| RTL/LTR | يدوي | ✅ تلقائي |
| ترجمة UI | ناقصة | ✅ كاملة |
| المؤشرات المرئية | ❌ | ✅ موجودة |
| الإشعارات | ❌ | ✅ للتطبيق |
| التحليلات | ❌ | ✅ شاملة |

---

## 🚀 **ابدأ الآن**

```bash
# 1. استخدم الملف الجديد
cp website/professional-index.html YOUR_SERVER/index.html

# 2. اختبر
open "https://flights.goaiapp.com?origin_iata=RUH&destination_iata=JED&date=2025-12-15&adults=1&lang=ar&currency=SAR"

# 3. راقب Console
# ستجد رسائل واضحة:
# 🌐 Language set to: ar
# 💰 Currency set to: SAR
# ✅ UI updated with language: ar
```

---

**الخلاصة:** الآن اللغة والعملة تنتقل بنفس الاحترافية التي تنتقل بها باقي البيانات! 🎉
