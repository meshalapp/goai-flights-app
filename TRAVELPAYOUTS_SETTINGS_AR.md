# 🔧 إعدادات Travelpayouts - حل مشكلة اللغة

## ⚠️ المشكلة

التطبيق يرسل `lang=en` (إنجليزي) لكن النتائج تظهر بالعربية.

**السبب:** إعدادات Travelpayouts Dashboard مضبوطة على **العربية كلغة أساسية**، وTravelpayouts يتجاهل معامل `locale` في الرابط.

---

## ✅ الحل الجذري (موصى به)

### الخطوة 1: تغيير إعدادات Dashboard

اذهب إلى: https://app.travelpayouts.com/whitelabels/web/650/domain

#### تبويب "Website domain"
1. غيّر **Language** إلى: **English** (كلغة أساسية)
2. اترك **Currency** كما هو: **Saudi riyal (SAR)**
3. اضغط "Save and continue"

#### تبويب "Content"
1. اضبط **Main language**: **English**
2. أضف **Additional languages**: Arabic
3. اضبط **Main currency**: **USD** أو **SAR**
4. أضف **Additional currencies**: SAR, USD, EUR, AED, GBP
5. اضغط "Save and continue"

### لماذا؟
عندما تكون الإنجليزية هي اللغة الأساسية:
- الويدجت يبدأ بالإنجليزية افتراضياً ✅
- عندما المستخدم يختار العربية في التطبيق، الويدجت يتحول للعربية تلقائياً ✅
- معامل `locale=ar` في الرابط يعمل بشكل صحيح ✅

---

## 🔧 الحل البديل: Custom HTML Code

إذا لم تستطع تغيير الإعدادات الأساسية، استخدم هذا الكود:

### في Travelpayouts Dashboard

اذهب إلى: **Custom HTML Code** تبويب

**أضف هذا الكود:**

```html
<!-- إجبار اللغة من رابط URL -->
<script>
(function() {
  console.log('🔧 GOAI: Forcing language from URL parameter');
  
  // قراءة اللغة من الرابط
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang') || params.get('locale') || 'en';
  const urlCurrency = params.get('currency') || 'USD';
  
  console.log('🌍 URL Language:', urlLang, '| Currency:', urlCurrency);
  
  // إجبار TPWL_CONFIGURATION قبل تحميل الويدجت
  if (!window.TPWL_CONFIGURATION) {
    window.TPWL_CONFIGURATION = {};
  }
  window.TPWL_CONFIGURATION.locale = urlLang;
  window.TPWL_CONFIGURATION.currency = urlCurrency;
  
  console.log('⚙️ TPWL_CONFIGURATION:', window.TPWL_CONFIGURATION);
  
  // إجبار TPWL_EXTRA بعد تحميل الويدجت
  let attempts = 0;
  const forceLocale = setInterval(() => {
    attempts++;
    
    if (typeof TPWL_EXTRA !== 'undefined') {
      const currentLocale = TPWL_EXTRA.locale;
      
      if (currentLocale !== urlLang) {
        TPWL_EXTRA.locale = urlLang;
        TPWL_EXTRA.currency = urlCurrency;
        console.log('✅ Forced locale from', currentLocale, 'to', urlLang);
        
        // إعادة تحميل الويدجت بالإعدادات الجديدة
        if (typeof TPWidgetApp !== 'undefined' && TPWidgetApp.reload) {
          TPWidgetApp.reload();
          console.log('🔄 Widget reloaded with new locale');
        }
      }
      
      clearInterval(forceLocale);
    }
    
    if (attempts >= 50) {
      console.warn('⚠️ Could not force locale - widget not initialized');
      clearInterval(forceLocale);
    }
  }, 200);
  
})();
</script>
```

**ضع هذا الكود في الأعلى** في قسم Custom HTML Code، **قبل** الكود الافتراضي للويدجت.

---

## 🧪 الاختبار

بعد التعديل:

### 1. امسح الكاش
```
- في Chrome: Ctrl+Shift+Delete
- في Safari: Cmd+Option+E
```

### 2. جرّب في التطبيق
1. اختر اللغة الإنجليزية في الإعدادات
2. ابحث عن رحلة
3. تحقق أن النتائج بالإنجليزية ✅

### 3. افتح Console في المتصفح
يجب أن ترى:
```
🌍 URL Language: en | Currency: USD
✅ Forced locale from ar to en
```

---

## 📊 الوضع الحالي

من الصور المرفقة:
- ✅ Domain: `flights.goaiapp.com`  
- ❌ **Primary language: Arabic** ← يجب تغييرها إلى **English**
- ⚠️ **Primary currency: SAR** ← يمكن تركها أو تغييرها
- ✅ Additional languages: English
- ✅ Additional currencies: AED, USD

**المطلوب:** تغيير اللغة الأساسية إلى الإنجليزية.

---

## 💡 نصائح

### لماذا لا يعمل `locale` في الرابط؟
Travelpayouts White Label يستخدم الإعدادات من Dashboard **أولاً**، ثم يحاول قراءة `locale` من الرابط. لكن إذا كانت اللغة الأساسية عربية، الويدجت يتجاهل المعامل.

### الحل الأمثل
1. **اجعل الإنجليزية اللغة الأساسية** في Dashboard
2. **أضف العربية كلغة إضافية**
3. التطبيق سيتحكم في اللغة من خلال معامل `lang` في الرابط

---

## 🔗 روابط مفيدة

- Dashboard: https://app.travelpayouts.com/whitelabels/web/650
- الدعم: https://support.travelpayouts.com/hc/en-us
- Documentation: https://www.travelpayouts.com/developers/api

---

## ⚡ ملخص سريع

**المشكلة:** اللغة الأساسية في Dashboard = العربية  
**الحل:** غيّر اللغة الأساسية إلى الإنجليزية  
**النتيجة:** التطبيق سيتحكم في اللغة بشكل صحيح ✅

**الكود في التطبيق صحيح 100%** - المشكلة في إعدادات Travelpayouts فقط.

---

## 📞 إذا استمرت المشكلة

1. أرسل screenshot من إعدادات Dashboard بعد التغيير
2. أرسل console logs من المتصفح
3. جرّب الرابط مباشرة:
   ```
   https://flights.goaiapp.com/travelpayouts-fixed.html?lang=en&currency=USD&origin_iata=RUH&destination_iata=JED&depart_date=20250615
   ```
   
   يجب أن تظهر النتائج بالإنجليزية.
