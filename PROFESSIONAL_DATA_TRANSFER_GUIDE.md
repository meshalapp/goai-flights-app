# 🎯 GOAI Flights - Professional Data Transfer Guide

## تحسينات نقل البيانات الاحترافية (Professional Data Transfer Improvements)

تم تحسين نظام نقل البيانات في التطبيق ليكون على مستوى التطبيقات العالمية مثل Booking.com، Airbnb، و Skyscanner.

---

## ✨ التحسينات الرئيسية (Key Improvements)

### 1. 📊 Type Safety - Type System قوي
```typescript
// Before: Untyped parameters
const params = { origin: 'JFK', destination: 'LHR' };

// After: Fully typed with validation
interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripClass?: 'economy' | 'business' | 'first';
  tripType?: 'one-way' | 'round-trip';
}
```

### 2. 🔄 Bidirectional Communication - اتصال ثنائي الاتجاه
```typescript
// React Native → WebView
window.ReactNativeWebView?.postMessage(JSON.stringify({
  type: 'WIDGET_LOADED',
  timestamp: Date.now()
}));

// WebView → React Native
const handleMessage = (event: any) => {
  const data = JSON.parse(event.nativeEvent.data);
  if (data.type === 'RESULTS_READY') {
    console.log('✅ Results ready with', data.payload.resultsCount, 'flights');
  }
};
```

### 3. 📝 Professional Logging - سجلات احترافية
```typescript
// Structured logging with emojis for easy scanning
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🚀 LuxuryFlightTransition Component Mounted');
console.log('🔗 Loading URL:', url);
console.log('🌍 Configuration:', {
  lang: 'ar',
  currency: 'SAR',
  origin: 'JFK',
  destination: 'LHR'
});
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
```

### 4. ⚡ Real-time State Updates - تحديثات فورية
```typescript
// Professional state management with callbacks
const [loadingPhase, setLoadingPhase] = useState<
  'preparing' | 'searching' | 'optimizing' | 'ready'
>('preparing');

// Phase transitions with user feedback
useEffect(() => {
  if (progress > 0.3) setLoadingPhase('searching');
  if (progress > 0.6) setLoadingPhase('optimizing');
  if (progress > 0.9) setLoadingPhase('ready');
}, [progress]);
```

### 5. 🛡️ Error Handling - معالجة الأخطاء
```typescript
// Comprehensive error handling
const handleWebViewError = (error: any) => {
  console.error('❌ WebView Error:', error.nativeEvent);
  console.error('🔗 URL:', url);
  
  setHasError(true);
  setErrorMessage('Failed to load search results. Please try again.');
  
  // Notify user with friendly message
  Alert.alert(
    user?.language === 'ar' ? 'حدث خطأ' : 'Error Occurred',
    errorMessage
  );
};
```

---

## 🔥 كيفية عمل نقل البيانات (How Data Transfer Works)

### المرحلة 1: جمع البيانات (Data Collection)
```typescript
// User fills form in HomeScreen
const [from, setFrom] = useState<Airport | null>(null);
const [to, setTo] = useState<Airport | null>(null);
const [date, setDate] = useState<Date | null>(null);
const [passengers, setPassengers] = useState({
  adults: 1,
  children: 0,
  infants: 0
});
```

### المرحلة 2: التحقق من الصحة (Validation)
```typescript
const hasAllRequiredFields = from && to && date && 
  (tripType === 'one-way' || returnDate);

if (!hasAllRequiredFields) {
  Alert.alert(
    isRTL ? 'معلومات ناقصة' : 'Missing Information',
    isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 
            'Please fill in all required fields'
  );
  return;
}
```

### المرحلة 3: بناء URL (URL Building)
```typescript
const buildTravelpayoutsURL = () => {
  const params = new URLSearchParams();
  
  // Core parameters
  params.set('lang', user?.language || 'en');
  params.set('currency', currency);
  params.set('theme', activeTheme || 'light');
  
  // Flight parameters
  params.set('origin_iata', from.code);
  params.set('destination_iata', to.code);
  params.set('depart_date', formatDateForHash(date));
  if (returnDate) params.set('return_date', formatDateForHash(returnDate));
  
  // Passenger parameters
  params.set('adults', passengers.adults.toString());
  params.set('children', passengers.children.toString());
  params.set('infants', passengers.infants.toString());
  
  return `${baseUrl}?${params.toString()}`;
};
```

### المرحلة 4: تمرير البيانات إلى WebView (Pass to WebView)
```typescript
<WebView
  source={{
    html: buildHTMLContent(url),
    baseUrl: 'https://flights.goaiapp.com'
  }}
  onMessage={handleMessage}
  onLoadProgress={handleLoadProgress}
/>
```

### المرحلة 5: معالجة البيانات في WebView (WebView Processing)
```javascript
// Inside WebView HTML
const config = {
  lang: '${lang}',
  currency: '${currency}',
  originIata: '${params.get('origin_iata')}',
  destinationIata: '${params.get('destination_iata')}',
  // ... more params
};

// Configure Travelpayouts
window.TPWL_CONFIGURATION = {
  locale: config.lang,
  currency: config.currency,
  resultsURL: "https://flights.goaiapp.com"
};

// Fill and submit form
TPWidgetApp.searchForm.setOrigin(config.originIata);
TPWidgetApp.searchForm.setDestination(config.destinationIata);
TPWidgetApp.searchForm.submit();
```

### المرحلة 6: إرسال النتائج (Send Results Back)
```javascript
// When results are ready
if (window.ReactNativeWebView) {
  window.ReactNativeWebView.postMessage(JSON.stringify({
    type: 'RESULTS_READY',
    timestamp: Date.now(),
    payload: {
      locale: config.lang,
      currency: config.currency,
      resultsCount: tickets.children.length
    }
  }));
}
```

---

## 📱 مقارنة مع التطبيقات العالمية (Comparison with Global Apps)

| Feature | GOAI Flights | Booking.com | Skyscanner |
|---------|--------------|-------------|------------|
| Type Safety | ✅ Full TypeScript | ✅ | ✅ |
| Error Handling | ✅ Comprehensive | ✅ | ✅ |
| Loading States | ✅ Multi-phase | ✅ | ✅ |
| Offline Support | 🔄 Planned | ✅ | ✅ |
| Real-time Updates | ✅ WebView Bridge | ✅ | ✅ |
| Professional Logging | ✅ Structured | ✅ | ✅ |
| Multi-language | ✅ AR/EN/ES/FR | ✅ | ✅ |
| Currency Support | ✅ Multiple | ✅ | ✅ |

---

## 🎨 مثال كامل (Complete Example)

### في React Native:
```typescript
// 1. User selects flight details
setFrom({ code: 'JFK', city: 'New York', country: 'USA' });
setTo({ code: 'LHR', city: 'London', country: 'UK' });
setDate(new Date('2025-02-15'));
setReturnDate(new Date('2025-02-22'));

// 2. User clicks search
const handleSearch = async () => {
  console.log('🔍 Starting flight search...');
  
  // Build URL with all parameters
  const url = buildTravelpayoutsURL();
  
  console.log('📋 Search Parameters:', {
    from: 'JFK',
    to: 'LHR',
    depart: '20250215',
    return: '20250222',
    passengers: { adults: 1, children: 0, infants: 0 }
  });
  
  // Navigate to results screen
  router.push({
    pathname: '/search-results',
    params: { url }
  });
};

// 3. In WebView screen, receive updates
const handleMessage = (event: any) => {
  const data = JSON.parse(event.nativeEvent.data);
  
  switch (data.type) {
    case 'WIDGET_LOADED':
      console.log('✅ Widget loaded at:', new Date(data.timestamp));
      break;
      
    case 'RESULTS_READY':
      console.log('✅ Results ready!');
      console.log('📊 Results Count:', data.payload.resultsCount);
      handleLoadEnd();
      break;
      
    case 'RESULTS_ERROR':
      console.error('❌ Error loading results:', data.payload.error);
      setHasError(true);
      break;
  }
};
```

### في WebView HTML:
```javascript
// 1. Parse URL parameters
const params = new URLSearchParams(window.location.search);
const config = {
  lang: params.get('lang') || 'en',
  currency: params.get('currency') || 'USD',
  originIata: params.get('origin_iata'),
  destinationIata: params.get('destination_iata'),
  departDate: params.get('depart_date'),
  returnDate: params.get('return_date')
};

// 2. Configure Travelpayouts
window.TPWL_CONFIGURATION = {
  locale: config.lang,
  currency: config.currency
};

// 3. Load widget
const script = document.createElement("script");
script.src = "https://tpwdg.com/wl_web/main.js?wl_id=650";
script.onload = () => {
  console.log('✅ Widget loaded');
  
  // Notify React Native
  window.ReactNativeWebView?.postMessage(JSON.stringify({
    type: 'WIDGET_LOADED',
    timestamp: Date.now()
  }));
  
  // Fill form
  fillAndSubmitForm();
};

// 4. Fill and submit
function fillAndSubmitForm() {
  TPWidgetApp.searchForm.setOrigin(config.originIata);
  TPWidgetApp.searchForm.setDestination(config.destinationIata);
  TPWidgetApp.searchForm.setDepartDate(config.departDate);
  TPWidgetApp.searchForm.submit();
  
  // Monitor results
  const monitor = setInterval(() => {
    const tickets = document.querySelector('#tpwl-tickets');
    
    if (tickets && tickets.children.length > 0) {
      clearInterval(monitor);
      
      // Notify React Native
      window.ReactNativeWebView?.postMessage(JSON.stringify({
        type: 'RESULTS_READY',
        payload: {
          resultsCount: tickets.children.length,
          locale: config.lang,
          currency: config.currency
        }
      }));
    }
  }, 500);
}
```

---

## 🔍 التصحيح والاختبار (Debugging & Testing)

### عرض السجلات (View Logs)
```bash
# React Native logs
npx react-native log-android  # Android
npx react-native log-ios      # iOS

# WebView logs (Chrome DevTools)
# 1. Open Chrome
# 2. Go to chrome://inspect
# 3. Find your WebView
# 4. Click "inspect"
```

### اختبار نقل البيانات (Test Data Transfer)
```typescript
// Add to your component for testing
useEffect(() => {
  console.log('🧪 Testing Data Transfer:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('From:', from);
  console.log('To:', to);
  console.log('Date:', date);
  console.log('Return Date:', returnDate);
  console.log('Passengers:', passengers);
  console.log('Currency:', currency);
  console.log('Language:', user?.language);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}, [from, to, date, returnDate, passengers, currency, user]);
```

---

## 🚀 نصائح للتحسين (Optimization Tips)

### 1. تقليل حجم البيانات المنقولة
```typescript
// ❌ Don't send unnecessary data
params.set('fullAirportData', JSON.stringify(airportObject));

// ✅ Send only what's needed
params.set('origin_iata', airport.code);
```

### 2. استخدام الضغط للبيانات الكبيرة
```typescript
import { compress, decompress } from 'lz-string';

// Compress large data
const compressed = compress(JSON.stringify(largeData));
params.set('data', compressed);

// Decompress in WebView
const data = JSON.parse(decompress(params.get('data')));
```

### 3. التخزين المؤقت (Caching)
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cache last search
await AsyncStorage.setItem('lastSearch', JSON.stringify({
  from, to, date, returnDate, passengers
}));

// Restore on app launch
const lastSearch = await AsyncStorage.getItem('lastSearch');
if (lastSearch) {
  const params = JSON.parse(lastSearch);
  setFrom(params.from);
  setTo(params.to);
  // ... restore other params
}
```

---

## 📚 الموارد الإضافية (Additional Resources)

- [React Native WebView Documentation](https://github.com/react-native-webview/react-native-webview)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Async Storage Guide](https://react-native-async-storage.github.io/async-storage/)
- [Professional Logging Best Practices](https://github.com/winstonjs/winston)

---

## 📞 الدعم (Support)

إذا واجهت أي مشاكل في نقل البيانات:

1. **تحقق من السجلات**: راجع console logs في React Native و WebView
2. **تحقق من Parameters**: تأكد من أن جميع المعاملات المطلوبة موجودة
3. **اختبر الاتصال**: تأكد من أن WebView يمكنه إرسال واستقبال الرسائل
4. **راجع الأخطاء**: ابحث عن أي أخطاء في console

---

**آخر تحديث**: 2025-01-06  
**الإصدار**: 2.0.0  
**الحالة**: ✅ جاهز للإنتاج (Production Ready)
