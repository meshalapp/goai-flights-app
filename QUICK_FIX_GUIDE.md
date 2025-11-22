# 🚀 دليل الإصلاح السريع - GOAI Flights

## المشكلة: الشاشة بيضاء

### الحل في 3 خطوات:

---

## 📱 الخطوة 1: افحص Console

### على الويب (Chrome/Safari):
1. افتح Developer Tools (F12)
2. اذهب لـ Console tab
3. جرّب البحث
4. راقب الـ logs

### على الموبايل (iOS):
1. افتح Safari على الكمبيوتر
2. Developer > Simulator > اسم الصفحة
3. راقب Console

### على الموبايل (Android):
1. افتح Chrome على الكمبيوتر
2. اكتب: `chrome://inspect`
3. اختر Device
4. راقب Console

---

## 🔍 الخطوة 2: حدد المشكلة

### السيناريو 1: لا يظهر أي logs
**المشكلة:** الصفحة لا تُحمّل أصلاً

**الحل السريع:**
```bash
# اختبر URL في المتصفح:
https://flights.goaiapp.com/travelpayouts-fixed.html?lang=en&currency=USD&origin_iata=RUH&destination_iata=JED&depart_date=20250615&adults=1&children=0&infants=0&trip_class=economy
```

إذا لم يعمل → الملف غير موجود على السيرفر (404)

**الحل:**
- ارفع `travelpayouts-fixed.html` على السيرفر
- تأكد من أن المسار صحيح: `public/travelpayouts-fixed.html`

---

### السيناريو 2: يتوقف عند "Widget initialization failed"
**المشكلة:** Travelpayouts widget لا يُحمّل

**الحل السريع:**
1. افتح [Travelpayouts Dashboard](https://www.travelpayouts.com)
2. اذهب لـ Settings > White Label
3. تحقق من:
   - ✅ WL ID = **650**
   - ✅ Domain = **flights.goaiapp.com**
   - ✅ Status = **Active**

---

### السيناريو 3: "Configuration mismatch"
**المشكلة:** اللغة/العملة لا تتغير

**السبب:** Travelpayouts Dashboard له إعدادات خاصة

**الحل السريع:**
1. افتح Travelpayouts Dashboard
2. Settings > White Label > WL ID 650
3. غيّر **Default Language** و **Default Currency**
4. Save

**أو:**

غيّر في Travelpayouts Dashboard:
- Language Settings
- Currency Settings
- للـ WL ID الخاص بك (650)

---

### السيناريو 4: يتوقف عند "Search submitted"
**المشكلة:** لا توجد نتائج

**الأسباب المحتملة:**
- ✅ Airport codes خاطئة (يجب أن تكون IATA codes صحيحة)
- ✅ التاريخ ماضي
- ✅ Travelpayouts API بطيئة

**الحل السريع:**
```javascript
// تحقق من صحة:
origin_iata: "RUH"      // ✅ صحيح (Riyadh)
destination_iata: "JED"  // ✅ صحيح (Jeddah)
depart_date: "20250615"  // ✅ صحيح (15 يونيو 2025)

// ❌ خطأ:
origin_iata: "Riyadh"    // يجب أن يكون "RUH"
depart_date: "15-06-25"  // يجب أن يكون "20250615"
```

---

## ⚡ الخطوة 3: جرّب الحلول السريعة

### الحل 1: امسح الكاش
```javascript
// في التطبيق:
// إذا كنت على الويب
localStorage.clear();
sessionStorage.clear();

// ثم أعد تحميل الصفحة
location.reload();
```

### الحل 2: اختبر بـ URL مباشر
```bash
# افتح هذا في المتصفح مباشرة:
https://flights.goaiapp.com/travelpayouts-fixed.html?lang=ar&currency=SAR&origin_iata=RUH&destination_iata=JED&depart_date=20250615&adults=1&children=0&infants=0&trip_class=economy&theme=light
```

إذا عمل في المتصفح لكن لا يعمل في التطبيق → مشكلة في WebView

### الحل 3: تحقق من WL ID
```html
<!-- في travelpayouts-fixed.html السطر 227 -->
<script>
script.src = 'https://tpwdg.com/wl_web/main.js?wl_id=650';
//                                                    ^^^
//                                      تأكد من أن هذا صحيح
</script>
```

### الحل 4: تحقق من Marker
```html
<!-- في travelpayouts-fixed.html السطر 188 -->
<script>
window.TPWL_CONFIGURATION = {
  locale: config.lang,
  currency: config.currency,
  resultsURL: window.location.origin + window.location.pathname,
  marker: '586'  // ← تأكد من أن هذا صحيح
};
</script>
```

---

## 🛠️ حلول متقدمة

### إذا استمرت المشكلة:

#### الحل A: استخدم iframe مباشر (اختبار سريع)
```typescript
// في components/LuxuryFlightTransition.tsx
// استبدل WebView بـ:
<iframe 
  src={url} 
  style={{ 
    width: '100%', 
    height: '100%', 
    border: 'none' 
  }} 
/>
```

#### الحل B: اختبر بدون WebView encryption
```typescript
// في components/LuxuryFlightTransition.tsx
<WebView
  source={{ uri: url }}
  originWhitelist={['*']}
  mixedContentMode="always"  // ← أضف هذا
  thirdPartyCookiesEnabled   // ← أضف هذا
/>
```

#### الحل C: استخدم WebView مبسط
```typescript
// اختبار بسيط - احذف كل الـ injected JS
<WebView
  source={{ uri: url }}
  onLoadEnd={() => console.log('Loaded!')}
  onError={(e) => console.error('Error:', e.nativeEvent)}
/>
```

---

## 📋 Checklist سريع

قبل أن تتواصل للدعم، تأكد من:

- [ ] ✅ `travelpayouts-fixed.html` موجود على السيرفر
- [ ] ✅ URL يعمل في المتصفح مباشرة
- [ ] ✅ WL ID = 650 في Dashboard
- [ ] ✅ Domain = flights.goaiapp.com في Dashboard
- [ ] ✅ Marker = 586
- [ ] ✅ Airport codes صحيحة (IATA)
- [ ] ✅ التواريخ بصيغة YYYYMMDD
- [ ] ✅ Console logs موجودة ومقروءة

---

## 📞 معلومات مهمة للدعم

إذا احتجت للدعم، أرسل:

1. **Console Logs كاملة**
   ```
   انسخ من Console ��ن أول log لآخر log
   ```

2. **URL الكامل**
   ```
   انسخ URL من المتصفح أو من Console
   ```

3. **Screenshots**
   - الشاشة البيضاء
   - Console logs
   - Error messages

4. **معلومات التطبيق**
   - Platform: iOS / Android / Web
   - Browser/WebView version
   - React Native version

---

## 🎯 المتوقع بعد الإصلاح

**عند النجاح، ستجد في Console:**
```
🚀 GOAI Flights Integration v9.0
✅ Travelpayouts widget script loaded successfully
✅ Widget ready! Initializing form fill...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Search Parameters: ...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Airports set: RUH -> JED
✅ Dates set: 20250615
✅ Passengers set: { adults: 1, ... }
🔍 Search submitted successfully!
✅ Results detected!
```

**وستظهر النتائج على الشاشة بعد ~5-10 ثواني**

---

## 🔧 الكود السريع للتجربة

### Test URL في المتصفح:
```
https://flights.goaiapp.com/travelpayouts-fixed.html?lang=en&currency=USD&origin_iata=JFK&destination_iata=LAX&depart_date=20250701&adults=1&children=0&infants=0&trip_class=economy
```

### Test بدون parameters:
```
https://flights.goaiapp.com/travelpayouts-fixed.html
```
يجب أن تظهر: "Error: Missing search information"

---

**جرّب الآن وأخبرني بالنتيجة! 🚀**
