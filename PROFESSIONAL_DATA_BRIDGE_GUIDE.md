# 🌉 GOAI Professional Data Bridge Architecture

## نظام احترافي عالمي لنقل البيانات بين React Native والـ WebView

تم تطوير هذا النظام باستخدام أفضل الممارسات العالمية لضمان نقل بيانات آمن وموثوق واحترافي.

---

## 🏗️ البنية المعمارية

### المكونات الرئيسية

```
┌─────────────────┐          ┌──────────────────┐          ┌─────────────────┐
│  React Native   │ ←────→   │  WebViewBridge   │ ←────→   │   WebView/Web   │
│   Application   │          │    (Service)     │          │   (Travelpayouts)│
└─────────────────┘          └──────────────────┘          └─────────────────┘
```

---

## 📦 الملفات الأساسية

### 1. `types/booking.ts` - Type-Safe Message Protocol
يحتوي على جميع أنواع الرسائل مع TypeScript types قوية:

```typescript
export type WebViewMessageType =
  | 'WIDGET_LOADED'
  | 'FORM_FILLED'
  | 'SEARCH_STARTED'
  | 'RESULTS_READY'
  | 'RESULTS_ERROR'
  | 'LOADING_PROGRESS'
  | 'BOOKING_SELECTED'
  | 'BOOKING_COMPLETED'
  | 'ANALYTICS_EVENT'
  | 'NAVIGATION'
  | 'ERROR'
  | 'PERFORMANCE_METRIC'
  | 'STATE_SYNC';
```

#### أنواع الرسائل المتاحة:

| نوع الرسالة | الوصف | الاتجاه |
|------------|-------|---------|
| **WIDGET_LOADED** | تحميل الويدجت بنجاح | WebView → RN |
| **FORM_FILLED** | تعبئة النموذج | WebView → RN |
| **SEARCH_STARTED** | بدء البحث | WebView → RN |
| **RESULTS_READY** | النتائج جاهزة | WebView → RN |
| **RESULTS_ERROR** | خطأ في النتائج | WebView → RN |
| **LOADING_PROGRESS** | تقدم التحميل | WebView → RN |
| **BOOKING_SELECTED** | اختيار حجز | WebView → RN |
| **BOOKING_COMPLETED** | إتمام الحجز | WebView → RN |
| **ANALYTICS_EVENT** | حدث تحليلي | ثنائي الاتجاه |
| **NAVIGATION** | تغيير الصفحة | WebView → RN |
| **ERROR** | أخطاء عامة | WebView → RN |
| **PERFORMANCE_METRIC** | قياسات الأداء | WebView → RN |
| **STATE_SYNC** | مزامنة الحالة | ثنائي الاتجاه |
| **REQUEST_REFRESH** | طلب إعادة تحميل | RN → WebView |

---

### 2. `services/WebViewBridge.ts` - Bridge Service
الخدمة الأساسية للتواصل بين React Native والـ WebView.

#### الميزات الرئيسية:

✅ **Message Queue**: رسائل تُخزن حتى يصبح WebView جاهز  
✅ **Type-Safe Routing**: توجيه آمن للرسائل حسب النوع  
✅ **Error Handling**: معالجة شاملة للأخطاء  
✅ **Analytics Integration**: تكامل مع أنظمة التحليلات  
✅ **Performance Tracking**: تتبع أداء كل عملية  
✅ **Bidirectional Communication**: اتصال ثنائي الاتجاه  

#### مثال استخدام:

```typescript
import { WebViewBridge } from '@/services/WebViewBridge';

const bridge = new WebViewBridge({
  onResultsReady: (data) => {
    console.log(`Found ${data.resultsCount} flights`);
    console.log(`Search took ${data.searchDuration}ms`);
  },
  onError: (data) => {
    if (data.fatal) {
      // Handle fatal error
    } else {
      // Handle recoverable error
    }
  },
  onPerformanceMetric: (data) => {
    // Track performance in analytics
    trackPerformance(data.metricName, data.value);
  },
});

// Set WebView reference
bridge.setWebViewRef(webViewRef);

// Mark as ready when loaded
bridge.setReady(true);

// Handle incoming messages
bridge.handleMessage(event);

// Send messages to WebView
bridge.syncState({ theme: 'dark', language: 'ar' });
bridge.requestRefresh();
```

---

### 3. `components/ProWebView.tsx` - Enhanced WebView Component
مكون WebView محسّن مع تكامل كامل للـ Bridge.

```typescript
<ProWebView 
  url={travelpayoutsUrl}
  bridgeConfig={{
    onResultsReady: (data) => {
      // Custom handling
    },
    onBookingCompleted: (data) => {
      // Save booking
      saveBooking(data);
    },
  }}
/>
```

---

## 🔄 تدفق البيانات (Data Flow)

### 1. من React Native إلى WebView:

```typescript
// في React Native
bridge.syncState({
  currency: 'SAR',
  language: 'ar',
  theme: 'dark'
});

// في WebView (يصل تلقائياً)
window.addEventListener('message', (event) => {
  const { type, payload } = event.data;
  if (type === 'STATE_SYNC') {
    updateLocalState(payload.state);
  }
});
```

### 2. من WebView إلى React Native:

```typescript
// في WebView
function sendMessage(type, payload) {
  const message = {
    type: type,
    timestamp: Date.now(),
    messageId: generateId(),
    payload: payload
  };
  
  window.ReactNativeWebView.postMessage(JSON.stringify(message));
}

sendMessage('RESULTS_READY', {
  resultsCount: 50,
  searchDuration: 2345,
  locale: 'ar',
  currency: 'SAR',
  cheapestPrice: 450,
  averagePrice: 750
});

// في React Native (يُستقبل تلقائياً عبر WebViewBridge)
onResultsReady: (data) => {
  console.log(`Found ${data.resultsCount} flights`);
}
```

---

## 📊 Performance Metrics

النظام يتتبع أداء كل عملية بدقة:

```typescript
// Metrics المُتتبعة تلقائياً:
- widget_script_load: وقت تحميل السكربت
- widget_ready: وقت جاهزية الويدجت
- search_duration: مدة البحث
- form_fill_time: وقت تعبئة النموذج
- results_render_time: وقت عرض النتائج
```

### مثال من WebView:

```javascript
const startTime = performance.now();

// ... عملية البحث ...

const duration = performance.now() - startTime;
sendPerformanceMetric('search_duration', duration, 'ms');
```

---

## 📈 Analytics Integration

تكامل احترافي مع أنظمة التحليلات:

```typescript
// في WebView
sendAnalytics('search_completed', 'search', {
  origin: 'RUH',
  destination: 'DXB',
  resultsCount: 45,
  duration: 2341,
  userLanguage: 'ar',
  userCurrency: 'SAR'
});

// في React Native
bridge.updateConfig({
  onAnalyticsEvent: (data) => {
    // أرسل إلى Firebase Analytics
    analytics().logEvent(data.eventName, data.eventProperties);
    
    // أو أرسل إلى أي نظام تحليلات آخر
    mixpanel.track(data.eventName, data.eventProperties);
  }
});
```

---

## 🛡️ Error Handling

معالجة شاملة للأخطاء مع التمييز بين الأخطاء القاتلة والقابلة للاسترداد:

```typescript
// في WebView
try {
  performCriticalOperation();
} catch (error) {
  sendMessage('ERROR', {
    error: error.message,
    errorType: 'script',
    fatal: false,  // ليس قاتل، يمكن الاستمرار
    context: {
      stage: 'form_fill',
      userAction: 'submit_search'
    }
  });
}

// في React Native
onError: (data) => {
  if (data.fatal) {
    // أظهر شاشة خطأ كاملة
    showErrorScreen(data.error);
  } else {
    // أظهر رسالة خطأ بسيطة
    Toast.show(data.error);
    
    // حاول الاسترداد
    if (data.context?.stage === 'form_fill') {
      retryFormFill();
    }
  }
  
  // سجل الخطأ في نظام التتبع
  Sentry.captureException(new Error(data.error), {
    extra: data.context
  });
}
```

---

## 🔄 State Synchronization

مزامنة الحالة بين التطبيق والـ WebView:

```typescript
// مزامنة من RN إلى WebView
useEffect(() => {
  bridge.syncState({
    user: {
      id: user.id,
      preferredAirlines: user.preferences.airlines,
      frequentRoutes: user.history.routes
    },
    settings: {
      currency: user.currency,
      language: user.language,
      notifications: user.settings.notifications
    }
  });
}, [user, bridge]);

// في WebView
window.addEventListener('message', (event) => {
  if (event.data.type === 'STATE_SYNC') {
    const { user, settings } = event.data.payload.state;
    
    // طبق الإعدادات
    updateCurrency(settings.currency);
    updateLanguage(settings.language);
    
    // خصص التجربة
    if (user.preferredAirlines) {
      highlightAirlines(user.preferredAirlines);
    }
  }
});
```

---

## 🎯 Use Cases

### Use Case 1: Track Complete Booking Journey

```typescript
const bridge = new WebViewBridge({
  onSearchStarted: (data) => {
    analytics.logEvent('search_started', {
      origin: data.searchParams.origin,
      destination: data.searchParams.destination
    });
  },
  
  onResultsReady: (data) => {
    analytics.logEvent('search_results', {
      count: data.resultsCount,
      duration: data.searchDuration
    });
  },
  
  onBookingSelected: (data) => {
    analytics.logEvent('flight_selected', {
      price: data.price,
      airline: data.airline
    });
  },
  
  onBookingCompleted: (data) => {
    analytics.logEvent('booking_completed', {
      bookingId: data.bookingId,
      totalPrice: data.totalPrice
    });
    
    // Save to database
    saveBooking({
      id: data.bookingId,
      confirmationCode: data.confirmationCode,
      price: data.totalPrice,
      currency: data.currency,
      timestamp: Date.now()
    });
  }
});
```

### Use Case 2: Dynamic Configuration

```typescript
// تغيير اللغة والعملة في الوقت الفعلي
const changeCurrency = (newCurrency: string) => {
  bridge.syncState({
    currency: newCurrency,
    locale: user.language
  });
  
  // إعادة تحميل للتطبيق
  setTimeout(() => {
    bridge.requestRefresh();
  }, 500);
};
```

### Use Case 3: Performance Monitoring

```typescript
const performanceMetrics: Record<string, number> = {};

bridge.updateConfig({
  onPerformanceMetric: (data) => {
    performanceMetrics[data.metricName] = data.value;
    
    // أرسل إلى نظام مراقبة الأداء
    if (data.value > THRESHOLD[data.metricName]) {
      reportSlowPerformance(data.metricName, data.value);
    }
  }
});
```

---

## 🔧 Advanced Features

### Message Queuing

الرسائل تُخزن تلقائياً إذا لم يكن WebView جاهز:

```typescript
// هذه الرسائل ستُرسل تلقائياً عندما يصبح WebView جاهز
bridge.syncState({ theme: 'dark' });  // في الانتظار
bridge.syncState({ language: 'ar' }); // في الانتظار

// عندما يصبح WebView جاهز
bridge.setReady(true); // ✅ ستُرسل جميع الرسائل المُخزنة
```

### Custom Message Handlers

```typescript
<ProWebView 
  url={url}
  bridgeConfig={{
    onResultsReady: (data) => {
      // Custom logic
      if (data.resultsCount === 0) {
        showNoResultsMessage();
      } else {
        hideLoadingScreen();
        enableUserInteraction();
      }
    },
    
    onLoadingProgress: (data) => {
      if (data) {
        updateProgressBar(data.progress);
        updatePhaseMessage(data.phase);
      }
    }
  }}
/>
```

---

## 📝 Best Practices

### 1. Always Handle Errors

```typescript
onError: (data) => {
  // ✅ Good
  logError(data);
  showUserFriendlyMessage(data);
  attemptRecovery(data);
  
  // ❌ Bad
  console.error(data); // فقط
}
```

### 2. Track Important Events

```typescript
// ✅ Track key user actions
onBookingSelected: (data) => {
  analytics.logEvent('flight_selected', data);
  updateRecommendations(data);
}

// ✅ Track performance
onPerformanceMetric: (data) => {
  performanceMonitoring.log(data);
}
```

### 3. Validate Data

```typescript
onResultsReady: (data) => {
  if (!data || data.resultsCount === undefined) {
    console.error('Invalid results data');
    return;
  }
  
  // ✅ Data is valid
  processResults(data);
}
```

### 4. Clean Up Resources

```typescript
useEffect(() => {
  const bridge = new WebViewBridge(config);
  bridge.setWebViewRef(webViewRef);
  
  return () => {
    // ✅ Always clean up
    bridge.destroy();
  };
}, []);
```

---

## 🎨 Integration Example

مثال كامل لاستخدام النظام:

```typescript
import { WebViewBridge, generateWebViewHTML } from '@/services/WebViewBridge';
import { useBookings } from '@/providers/BookingProvider';
import { WebView } from 'react-native-webview';

export function FlightSearchScreen() {
  const webViewRef = useRef<WebView>(null);
  const { currency, language } = useUser();
  const { addBooking } = useBookings();
  
  const bridge = useMemo(() => new WebViewBridge({
    onWidgetLoaded: (data) => {
      console.log('Widget ready with locale:', data.locale);
    },
    
    onSearchStarted: (data) => {
      analytics.logEvent('search_started', {
        route: `${data.searchParams.origin}-${data.searchParams.destination}`
      });
    },
    
    onResultsReady: (data) => {
      hideLoadingScreen();
      analytics.logEvent('results_loaded', {
        count: data.resultsCount,
        duration: data.searchDuration
      });
    },
    
    onBookingCompleted: async (data) => {
      await addBooking({
        id: data.bookingId,
        confirmationCode: data.confirmationCode,
        totalPrice: data.totalPrice,
        currency: data.currency,
        status: 'confirmed',
        createdAt: new Date().toISOString()
      });
      
      navigation.navigate('BookingConfirmation', {
        bookingId: data.bookingId
      });
    },
    
    onError: (data) => {
      logError(data);
      Toast.show(getErrorMessage(data.error, language));
    }
  }), [language, addBooking]);
  
  useEffect(() => {
    bridge.setWebViewRef(webViewRef);
    return () => bridge.destroy();
  }, [bridge]);
  
  const html = generateWebViewHTML({
    locale: language,
    currency: currency,
    theme: 'light',
    originIata: route.params.origin,
    destinationIata: route.params.destination,
    departDate: route.params.departDate,
    returnDate: route.params.returnDate,
    adults: route.params.adults,
    children: route.params.children,
    infants: route.params.infants,
    tripClass: route.params.tripClass
  });
  
  return (
    <WebView
      ref={webViewRef}
      source={{ html, baseUrl: 'https://flights.goaiapp.com' }}
      onMessage={(e) => bridge.handleMessage(e)}
      onLoadEnd={() => bridge.setReady(true)}
      javaScriptEnabled
      domStorageEnabled
    />
  );
}
```

---

## 🚀 Next Steps

1. **Add Firebase Analytics Integration**
2. **Add Sentry Error Tracking**
3. **Add Performance Monitoring Dashboard**
4. **Add A/B Testing Support**
5. **Add Offline Support**

---

## 📚 References

- [React Native WebView Docs](https://github.com/react-native-webview/react-native-webview)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Mobile App Architecture Patterns](https://martinfowler.com/architecture/)

---

## 🎯 Summary

هذا النظام يوفر:

✅ **Type-Safe Communication** - اتصال آمن مع TypeScript  
✅ **Error Handling** - معالجة شاملة للأخطاء  
✅ **Performance Tracking** - تتبع الأداء  
✅ **Analytics Integration** - تكامل مع التحليلات  
✅ **Bidirectional Messaging** - رسائل ثنائية الاتجاه  
✅ **Message Queuing** - قائمة انتظار للرسائل  
✅ **State Synchronization** - مزامنة الحالة  
✅ **Professional Architecture** - بنية احترافية عالمية  

---

**تم تطويره باحترافية عالية لتطبيق GOAI Flights 🚀**
