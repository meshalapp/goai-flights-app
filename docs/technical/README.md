# 📚 GOAI Technical Documentation

**الإصدار:** 1.0  
**التاريخ:** 2025-11-12

---

## 📁 محتويات المجلد

هذا المجلد يحتوي على الوثائق الفنية الشاملة لمشروع تكامل GOAI مع Travelpayouts.

### الملفات الرئيسية:

| الملف | الوصف |
| :--- | :--- |
| `GOAI_Technical_Documentation_Phase1.md` | **الوثيقة الرئيسية** - تحتوي على شرح شامل للتكامل |
| `goai-data-flow-diagram.png` | مخطط تدفق البيانات (Data Flow Diagram) |
| `goai-architecture-diagram.png` | مخطط بنية النظام (System Architecture) |
| `goai-sequence-diagram.png` | مخطط التسلسل (Sequence Diagram) |
| `goai-*.mmd` | ملفات Mermaid المصدرية للمخططات |

---

## 🎯 المحتوى الرئيسي

### 1. **نظرة عامة**
- أهداف المشروع
- المرحلة الحالية (Phase 1)

### 2. **بنية النظام**
- المكونات الرئيسية
- مخطط معماري شامل

### 3. **تدفق البيانات**
- كيفية انتقال البيانات من التطبيق إلى White Label
- مخططات تفصيلية

### 4. **معاملات الرابط (URL Parameters)**
- جدول شامل لجميع المعاملات
- أمثلة عملية

### 5. **نقاط API المقترحة (Phase 2)**
- تصميم API للمستقبل
- أمثلة على الطلبات والاستجابات

### 6. **قائمة التحقق للاختبار**
- اختبارات وظيفية
- اختبارات الواجهة
- اختبارات التوافق (Safari, Chrome, iOS)

### 7. **ملاحظات CORS**
- الوضع الحالي
- المتطلبات المستقبلية

---

## 🔍 المخططات

### مخطط تدفق البيانات (Data Flow)
![Data Flow Diagram](goai-data-flow-diagram.png)

يوضح هذا المخطط كيفية انتقال البيانات من المستخدم في التطبيق حتى عرض النتائج في صفحة White Label.

### مخطط بنية النظام (Architecture)
![Architecture Diagram](goai-architecture-diagram.png)

يوضح هذا المخطط المكونات الرئيسية للنظام وكيفية تفاعلها مع بعضها.

### مخطط التسلسل (Sequence)
![Sequence Diagram](goai-sequence-diagram.png)

يوضح هذا المخطط تسلسل العمليات والرسائل بين المكونات المختلفة.

---

## 📊 معاملات الرابط

| المعامل | النوع | إلزامي | مثال |
| :--- | :--- | :--- | :--- |
| `origin` | String | ✅ | `RUH` |
| `destination` | String | ✅ | `DXB` |
| `departDate` | String | ✅ | `2025-12-01` |
| `returnDate` | String | ❌ | `2025-12-05` |
| `adults` | Integer | ✅ | `1` |
| `children` | Integer | ✅ | `0` |
| `infants` | Integer | ✅ | `0` |
| `cabin` | String | ✅ | `economy` |
| `language` | String | ✅ | `ar` |
| `currency` | String | ❌ | `SAR` |
| `theme` | String | ❌ | `light` |

**مثال على رابط كامل:**
```
https://flights.goaiapp.com?origin=RUH&destination=DXB&departDate=2025-12-01&returnDate=2025-12-05&adults=1&children=0&infants=0&cabin=economy&language=ar
```

---

## ✅ قائمة الاختبار

### الاختبار الوظيفي:
- [ ] صحة البيانات
- [ ] إخفاء النموذج
- [ ] البحث التلقائي
- [ ] نتائج متطابقة
- [ ] رحلة ذهاب فقط
- [ ] لغات متعددة

### اختبار الواجهة:
- [ ] التحسينات البصرية
- [ ] Loading Spinner
- [ ] الحركات (Animations)
- [ ] تأثيرات المرور (Hover)
- [ ] التجاوب (Responsiveness)

### اختبار التوافق:
- [ ] Chrome (Desktop)
- [ ] Safari (Desktop)
- [ ] Chrome (Android)
- [ ] Safari (iOS)
- [ ] iOS Simulator

---

## 🚀 الخطوات التالية (Phase 2)

### المخطط لها:

1. **بناء API Proxy على Vercel**
   - Endpoint: `POST /api/v1/flights/search`
   - يعمل كوسيط بين التطبيق و Travelpayouts API

2. **عرض النتائج داخل التطبيق**
   - بدلاً من فتح متصفح خارجي
   - تجربة مستخدم أفضل

3. **إضافة ميزات متقدمة**
   - Filters (السعر، الوقت، المطارات)
   - Sort (الترتيب حسب السعر، المدة)
   - Bookmarks (حفظ الرحلات المفضلة)

---

## 📝 ملاحظات

### CORS:
- **المرحلة 1:** لا توجد مشاكل (Full Redirect)
- **المرحلة 2:** يجب التعامل مع CORS عند بناء API Proxy

### Ad Blocker:
- **مهم جداً:** يجب تعطيل Ad Blocker عند الاختبار
- **السبب:** قد يمنع تحميل سكريبتات Travelpayouts

---

## 📞 الدعم

للأسئلة أو المساعدة، راجع:
- `GOAI_Technical_Documentation_Phase1.md` - الوثيقة الكاملة
- `../ui-enhancements/` - وثائق التحسينات البصرية

---

**تم إنشاء هذه الوثائق بواسطة:** Manus AI  
**التاريخ:** 2025-11-12

**جاهز للاستخدام! 📚**
