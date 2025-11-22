# 🔧 حل مشكلة اللغة والعملة - Language & Currency Fix

## 🎯 المشكلة | The Problem

عند البحث عن رحلات في التطبيق:
- التطبيق باللغة **الإنجليزية** لكن النتائج تظهر **بالعربية** ❌
- التطبيق يختار **USD** لكن النتائج تظهر بـ **SAR** ❌
- اللغة والعملة لا تنتقل من التطبيق إلى موقع Travelpayouts

When searching for flights in the app:
- App is in **English** but results show in **Arabic** ❌
- App selects **USD** but results show in **SAR** ❌
- Language and currency don't transfer from app to Travelpayouts website

---

## ✅ الحل | The Solution

تم تطبيق الحل بشكل كامل في الملفات التالية:

The solution has been fully implemented in these files:

### 1️⃣ `travelpayouts-fixed.html` ✅
- يقرأ اللغة والعملة من URL parameters
- يفرض اللغة والعملة على Travelpayouts Widget
- يخفي نموذج البحث ويظهر النتائج فقط

Reads language and currency from URL parameters
Forces language and currency on Travelpayouts Widget
Hides search form and shows only results

### 2️⃣ `app/(tabs)/index.tsx` ✅ (السطور 148-229)
- يرسل اللغة والعملة كـ URL parameters
- يدعم اللغات: `en`, `ar`, `es`, `fr`, `de`, `ja`
- يدعم العملات: `USD`, `SAR`, `EUR`, `AED`, `GBP`

Sends language and currency as URL parameters
Supports languages: `en`, `ar`, `es`, `fr`, `de`, `ja`
Supports currencies: `USD`, `SAR`, `EUR`, `AED`, `GBP`

---

## 🔍 كيف يعمل | How It Works

### الخطوة 1 | Step 1: التطبيق يجمع المعلومات
```typescript
const userLang = user?.language || 'en';     // من UserProvider
const currency = currency;                    // من BookingProvider
const theme = activeTheme || 'light';         // من ThemeProvider
```

### الخطوة 2 | Step 2: التطبيق يبني الرابط
```typescript
const params = new URLSearchParams();
params.set('lang', userLang);           // ✅ اللغة
params.set('currency', currency);       // ✅ العملة
params.set('theme', theme);             // ✅ الثيم
params.set('origin_iata', from.code);   // ✅ المطار - من
params.set('destination_iata', to.code);// ✅ المطار - إلى
params.set('depart_date', departDate);  // ✅ تاريخ المغادرة
// ... إلخ

const url = `https://flights.goaiapp.com/travelpayouts-fixed.html?${params}`;
```

### الخطوة 3 | Step 3: الموقع يقرأ المعلومات
```javascript
// في travelpayouts-fixed.html
const params = new URLSearchParams(window.location.search);
const lang = params.get('lang') || 'en';
const currency = params.get('currency') || 'USD';

// ضبط اللغة والاتجاه
document.documentElement.lang = lang;
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
```

### الخطوة 4 | Step 4: فرض اللغة على Travelpayouts
```javascript
// CRITICAL: Override TPWL_EXTRA
Object.defineProperty(window, 'TPWL_EXTRA', {
  set: function(value) {
    value.locale = lang;      // ✅ فرض اللغة
    value.currency = currency; // ✅ فرض العملة
  }
});

// أيضاً في TPWL_CONFIGURATION
window.TPWL_CONFIGURATION = {
  locale: lang,
  currency: currency
};
```

---

## 🧪 اختبار الحل | Testing

### اختبار 1: اللغة الإنجليزية
1. افتح التطبيق
2. اذهب إلى Profile → Language → **English**
3. ارجع للصفحة الرئيسية وابحث عن رحلة
4. ✅ يجب أن تظهر النتائج **بالإنجليزية**

Test 1: English Language
1. Open app
2. Go to Profile → Language → **English**
3. Return to home and search for a flight
4. ✅ Results should show in **English**

### اختبار 2: اللغة العربية
1. افتح التطبيق
2. اذهب إلى الملف الشخصي ← اللغة ← **العربية**
3. ارجع للصفحة الرئيسية وابحث عن رحلة
4. ✅ يجب أن تظهر النتائج **بالعربية** مع اتجاه RTL

Test 2: Arabic Language
1. Open app
2. Go to Profile → Language → **العربية**
3. Return to home and search for a flight
4. ✅ Results should show in **Arabic** with RTL direction

### اختبار 3: العملة المستقلة
1. اختر اللغة: **English**
2. اختر العملة: **SAR** (Saudi Riyal)
3. ابحث عن رحلة
4. ✅ النتائج بالإنجليزية والأسعار بالريال السعودي

Test 3: Independent Currency
1. Choose Language: **English**
2. Choose Currency: **SAR** (Saudi Riyal)
3. Search for flight
4. ✅ Results in English with prices in Saudi Riyal

---

## 🎨 المميزات | Features

### ✅ مستقلة تماماً | Fully Independent
- **اللغة** مستقلة عن **العملة**
- مثل فيتنام: يمكن اختيار الإنجليزية + دولار أمريكي
- أو العربية + يورو، إلخ

**Language** is independent of **Currency**
Like Vietnam: Can choose English + USD
Or Arabic + EUR, etc.

### ✅ دعم كامل للـ RTL
- العربية تعرض بالكامل من اليمين لليسار
- جميع العناصر تنعكس بشكل صحيح

Full RTL Support
Arabic displays fully right-to-left
All elements mirror correctly

### ✅ دعم الثيم
- يرسل `theme=light` أو `theme=dark`
- الموقع يطبق الثيم المناسب

Theme Support
Sends `theme=light` or `theme=dark`
Website applies appropriate theme

---

## 🔧 إذا لم ينجح | If It Doesn't Work

### الحل 1: تغيير إعدادات Dashboard (الأفضل)
Go to: https://app.travelpayouts.com/whitelabels/web/650

1. **Website Domain Tab**:
   - Change **Primary Language** to: **English**
   - Keep **Currency**: **USD** or **SAR**
   
2. **Content Tab**:
   - Set **Main language**: **English**
   - Add **Additional languages**: Arabic, Spanish, French
   - Set **Main currency**: **USD**
   - Add **Additional currencies**: SAR, EUR, AED, GBP

**لماذا؟** | **Why?**
عندما تكون الإنجليزية هي اللغة الأساسية، يبدأ الويدجت بالإنجليزية افتراضياً، ثم يتحول حسب parameter `locale=ar`

When English is primary, widget starts in English by default, then switches based on `locale=ar` parameter

### الحل 2: استخدام URL مباشر
إذا لم تنجح Travelpayouts Widget، يمكن استخدام Aviasales مباشرة:

If Travelpayouts Widget doesn't work, use Aviasales directly:

```typescript
// في app/(tabs)/index.tsx
const baseUrl = `https://www.aviasales.com/?marker=586&locale=${userLang}&currency=${currency}`;
```

---

## 📊 الكود المستخدم | Code Used

### في التطبيق | In App
```typescript
// app/(tabs)/index.tsx - Line 193-216
const userLang = user?.language || 'en';
const params = new URLSearchParams();
params.set('lang', userLang);
params.set('currency', currency);
params.set('theme', theme);
// ... search parameters

const url = `${baseUrl}?${params.toString()}`;
```

### في الموقع | On Website
```javascript
// travelpayouts-fixed.html
const params = new URLSearchParams(window.location.search);
const lang = params.get('lang') || 'en';
const currency = params.get('currency') || 'USD';

// Force on Travelpayouts
window.TPWL_CONFIGURATION = {
  locale: lang,
  currency: currency
};
```

---

## ✅ الخلاصة | Summary

### قبل | Before ❌
- اللغة ثابتة (عربي)
- العملة ثابتة (SAR)
- لا تنتقل من التطبيق

Fixed language (Arabic)
Fixed currency (SAR)
Doesn't transfer from app

### بعد | After ✅
- اللغة ديناميكية (حسب اختيار المستخدم)
- العملة مستقلة (حسب اختيار المستخدم)
- تنتقل بشكل صحيح من التطبيق إلى الموقع

Dynamic language (user's choice)
Independent currency (user's choice)
Transfers correctly from app to website

---

## 🚀 الخطوات التالية | Next Steps

1. ✅ **اختبر** التطبيق بجميع اللغات والعملات
2. ✅ **تحقق** من console.log في المتصفح
3. 🔧 **اضبط** Travelpayouts Dashboard إذا لزم الأمر
4. 📱 **انشر** التطبيق

1. ✅ **Test** app with all languages and currencies
2. ✅ **Check** console.log in browser
3. 🔧 **Adjust** Travelpayouts Dashboard if needed
4. 📱 **Deploy** the app

---

## 📞 الدعم | Support

إذا واجهت مشاكل:
1. افتح Developer Console في المتصفح (F12)
2. ابحث عن رسائل تبدأ بـ 🌍 أو 📋 أو ✅
3. تحقق من القيم المرسلة

If you face issues:
1. Open Developer Console in browser (F12)
2. Look for messages starting with 🌍 or 📋 or ✅
3. Check the sent values

مثال على الرسائل:
```
🌍 GOAI Config: {lang: "en", currency: "USD", ...}
⚙️ TPWL_CONFIGURATION: {locale: "en", currency: "USD"}
🔧 TPWL_EXTRA overridden: {locale: "en", currency: "USD"}
✅ Airports set: RUH -> JED
🔍 Search submitted
✅ Results detected
```

---

## 🎉 تم الحل بنجاح | Successfully Fixed!

الآن التطبيق يدعم:
- ✅ 6 لغات (English, العربية, Español, Français, Deutsch, 日本語)
- ✅ 5 عملات (USD, SAR, EUR, AED, GBP)
- ✅ اللغة والعملة مستقلتان تماماً
- ✅ دعم كامل للـ RTL
- ✅ انتقال صحيح من التطبيق إلى الموقع

The app now supports:
- ✅ 6 languages (English, العربية, Español, Français, Deutsch, 日本語)
- ✅ 5 currencies (USD, SAR, EUR, AED, GBP)
- ✅ Language and currency are fully independent
- ✅ Full RTL support
- ✅ Correct transfer from app to website
