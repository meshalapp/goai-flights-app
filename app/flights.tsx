import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Dimensions,
  Platform,
  Animated,
  I18nManager,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Stack } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';

import { useBookings } from '@/providers/BookingProvider';
import { RefreshCw } from 'lucide-react-native';

import AppleNavigationBar from '@/components/AppleNavigationBar';
import useSmartNavigation from '@/hooks/useSmartNavigation';

const { height: screenHeight } = Dimensions.get('window');

export default function GoaiFlightWidget() {
  const params = useLocalSearchParams<{
    origin?: string;
    destination?: string;
    departDate?: string;
    returnDate?: string;
    adults?: string;
    children?: string;
    infants?: string;
    cabin?: string;
  }>();

  const router = useRouter();
  const { colors } = useTheme();
  const { currency } = useBookings();
  const webViewRef = useRef<WebView>(null);
  const [canGoBack, setCanGoBack] = React.useState(false);
  const { smartGoBack } = useSmartNavigation({
    enableHaptics: true,
    enableAnalytics: true,
    fallbackRoute: '/(tabs)'
  });

  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [webViewHeight, setWebViewHeight] = React.useState<number>(screenHeight);
  const [hasError, setHasError] = React.useState<boolean>(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const spinnerAnim = useRef(new Animated.Value(0)).current;

  const isRTL = I18nManager.isRTL; // Match app-wide RTL setting
  const language = 'ar'; // Force Arabic language only

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinnerAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading]);

  const buildFlightUrl = (): string => {
    const baseUrl = 'https://flights.goaiapp.com';
    const queryParams = new URLSearchParams({
      hide_search: '1',
      from_app: '1',
      lang: 'ar', // Force Arabic language in URL
      language: 'ar', // Explicit language param
      locale: 'ar', // Force Arabic only
      currency: 'SAR', // Force SAR currency
      origin: params.origin || 'RUH',
      destination: params.destination || 'JED',
      departDate: params.departDate || new Date().toISOString().split('T')[0],
      ...(params.returnDate && { returnDate: params.returnDate }),
      adults: params.adults || '1',
      children: params.children || '0',
      infants: params.infants || '0',
      cabin: params.cabin || 'economy',
      hideHeader: 'true',
      hideSearch: 'true',
      hideSearchCard: 'true',
      embedded: 'true',
      resultsOnly: 'true',
    });

    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('🛫 GOAI Flight Widget URL:', fullUrl);
    console.log('📋 Parameters:', {
      origin: params.origin,
      destination: params.destination,
      departDate: params.departDate,
      returnDate: params.returnDate,
      passengers: `${params.adults}A ${params.children}C ${params.infants}I`,
      language,
      currency,
    });

    return fullUrl;
  };

  const injectedJavaScript = `
    (function() {
      console.log('🚀 GOAI Flight Widget - Apple-Grade Solution v6.0');
      
      try {
        if (document && document.documentElement) {
          document.documentElement.lang = 'ar';
          document.documentElement.dir = 'rtl';
        }
        if (document && document.body) {
          document.body.dir = 'rtl';
          document.body.style.direction = 'rtl';
        }
      } catch (e) {}

      window.GOAI_WIDGET_CONFIG = {
        isEmbedded: true,
        platform: '${Platform.OS}',
        language: 'ar',
        currency: 'SAR',
        rtl: true
      };

      // ======= حل Apple الاحترافي - استهداف مباشر للعناصر =======
      
      // 1. إخفاء فوري للعناصر المحددة في HTML
      const immediateHide = () => {
        // استهداف العناصر بالـ ID و Class المحددة في HTML
        const elementsToHide = [
          '#searchHeader',
          '#tpwl-search',
          '.tpwl-search-header',
          '.tpwl-logo-header',
          'header',
          '[class*="search"]',
          '[id*="search"]'
        ];
        
        elementsToHide.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            el.style.height = '0';
            el.style.overflow = 'hidden';
            el.remove(); // حذف نهائي
          });
        });
      };
      
      // 2. حقن CSS قوي جداً
      const injectAppleCSS = () => {
        const style = document.createElement('style');
        style.innerHTML = \`
          /* إخفاء كامل للعناصر المحددة في HTML */
          #searchHeader,
          .tpwl-search-header,
          #tpwl-search,
          .tpwl-logo-header,
          header {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            overflow: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            position: absolute !important;
            left: -9999px !important;
            top: -9999px !important;
          }
          
          /* إخفاء أي عنصر يحتوي على search */
          [class*="search"],
          [id*="search"],
          form,
          .tp-search-form,
          .search-form,
          .search-form-wrapper,
          .search-widget {
            display: none !important;
          }
          
          /* تحريك المحتوى للأعلى */
          body, main, #tpwl-tickets {
            margin-top: 0 !important;
            padding-top: 0 !important;
          }
          
          /* إخفاء أول 300 بكسل */
          body::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 300px;
            background: white;
            z-index: 99999;
          }
        \`;
        document.head.appendChild(style);
      };
      
      // 3. مراقب قوي للتغييرات
      const setupAppleObserver = () => {
        const observer = new MutationObserver(() => {
          // إخفاء فوري لأي عنصر جديد
          immediateHide();
        });
        
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class', 'id']
        });
      };

      // ======= الحل الاحترافي النهائي =======
      
      // 1. تقنية Viewport Clipping - قص الجزء العلوي من الصفحة نهائياً
      const applyViewportClipping = () => {
        // إنشاء wrapper يخفي الجزء العلوي
        const wrapper = document.createElement('div');
        wrapper.id = 'goai-viewport-wrapper';
        wrapper.style.cssText = \`
          position: fixed !important;
          top: -350px !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100vw !important;
          height: calc(100vh + 350px) !important;
          overflow: hidden !important;
          z-index: 999999 !important;
          background: white !important;
        \`;
        
        // نقل كل محتوى body إلى الـ wrapper
        while (document.body.firstChild) {
          wrapper.appendChild(document.body.firstChild);
        }
        document.body.appendChild(wrapper);
        
        // تطبيق أنماط على الـ body
        document.body.style.cssText = \`
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          height: 100vh !important;
        \`;
      };
      
      // 2. حذف ذكي بناءً على الموقع والمحتوى
      const smartElementRemoval = () => {
        const removeIfSearchElement = (element) => {
          if (!element) return false;
          
          // فحص النص المحتوى
          const text = element.textContent || '';
          const searchKeywords = ['بحث', 'Search', 'من', 'إلى', 'From', 'To', 'تاريخ', 'Date', 'المغادرة', 'العودة', 'Departure', 'Return'];
          
          if (searchKeywords.some(keyword => text.includes(keyword))) {
            element.remove();
            return true;
          }
          
          // فحص الموقع - إذا كان في أعلى 300 بكسل
          const rect = element.getBoundingClientRect();
          if (rect.top < 300 && rect.height > 0) {
            element.remove();
            return true;
          }
          
          return false;
        };
        
        // تطبيق على كل العناصر
        document.querySelectorAll('*').forEach(removeIfSearchElement);
      };
      
      // 3. إخفاء CSS متطور مع animation
      const advancedCSSHiding = () => {
        const style = document.createElement('style');
        style.id = 'goai-advanced-hide';
        style.textContent = \`
          /* تحريك لإخفاء العناصر */
          @keyframes hideElement {
            to {
              opacity: 0;
              transform: translateY(-1000px);
              height: 0;
            }
          }
          
          /* تطبيق على عناصر البحث */
          form, [role="search"], [type="search"],
          input[type="text"], input[type="date"],
          select, button:not(.ticket-button),
          .search-form, .booking-form,
          [class*="search"], [id*="search"],
          [class*="booking"]:not(.booking-details),
          header, nav, .header, .navbar {
            animation: hideElement 0.1s forwards !important;
            pointer-events: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
          }
          
          /* ضمان عرض النتائج فقط */
          .tickets, .results, [class*="ticket"], [class*="result"] {
            display: block !important;
            opacity: 1 !important;
            visibility: visible !important;
          }
          
          /* إخفاء أول 350 بكسل */
          body > *:first-child,
          body > *:nth-child(2) {
            position: absolute !important;
            top: -9999px !important;
            left: -9999px !important;
          }
        \`;
        document.head.appendChild(style);
      };

      // 2. حذف عناصر محددة بقوة
      const aggressiveRemoval = () => {
        // حذف أول 5 عناصر في الصفحة
        const bodyChildren = document.body.children;
        for (let i = 0; i < Math.min(5, bodyChildren.length); i++) {
          const element = bodyChildren[i];
          if (element && !element.classList.contains('tickets') && !element.classList.contains('results')) {
            element.remove();
          }
        }
        
        // حذف أي عنصر يحتوي على نماذج
        document.querySelectorAll('form, [role="form"], [type="submit"], input, select, button').forEach(el => {
          if (!el.closest('.tickets') && !el.closest('.results')) {
            el.remove();
          }
        });
      };

      // ======= 1. حذف مباشر - يتم حذف العنصر من DOM =======
      const removeSearchElements = () => {
        console.log('🗑️ Starting aggressive DOM removal...');
        
        // قائمة شاملة من المحددات لكرت البحث وعناصر البحث
        const selectors = [
          // محددات عامة
          'header', 'nav', '.header', '.navigation', '.navbar', '.top-bar', 'footer', '.footer',
          
          // محددات خاصة بكرت البحث
          '.search-form-container', '.search-form', '.search-card', '.search-box', '.search-wrapper',
          '.booking-form', '.flight-search-form', '.flight-search', '.search-panel', '.search-widget',
          '.flight-search-widget', '.flight-booking-widget', '.booking-widget', '.booking-panel',
          
          // محددات معرفات
          '#search-form', '#search-card', '#booking-form', '#search-panel', '#search-widget',
          '#flight-search', '#flight-booking', '#booking-widget', '#booking-panel',
          
          // محددات خاصة بـ Travelpayouts
          '#tpwl-search', '.tpwl-search', '.tpwl-search-header', '.tpwl-header', '.tpwl-logo', '.tpwl-logo-header',
          '.tp-widget', '.tp-search-form', '.tp-form', '.tp-search', '.tp-widget-container',
          
          // محددات متقدمة باستخدام خصائص الاسم
          '[class*=search][class*=form]', '[class*=search][class*=card]', '[class*=search][class*=box]',
          '[class*=search][class*=panel]', '[class*=search][class*=widget]', '[class*=booking][class*=form]',
          '[class*=booking][class*=widget]', '[class*=flight][class*=search]', '[class*=flight][class*=booking]',
          '[class*=tpwl-search]', '[class*=tp-][class*=search]', '[class*=tp-][class*=widget]',
          
          // محددات معرفات متقدمة
          '[id*=search][id*=form]', '[id*=search][id*=card]', '[id*=search][id*=panel]',
          '[id*=booking][id*=form]', '[id*=flight][id*=search]',
          
          // محددات data-testid
          '[data-testid*=search-form]', '[data-testid*=search]', '[data-testid*=booking]',
          '[data-testid*=flight]', '[data-testid*=search-card]', '[data-testid*=search-panel]',
          
          // محددات أخرى
          'form[class*=search]', 'div[class*=search-container]', 'section[class*=search]',
          'div[class*=booking-container]', 'section[class*=booking]', 'div[class*=flight-search]',
          
          // محددات خاصة بالتطبيق
          '.flight-search-card', '.flight-search-container', '.search-results-header',
          '.search-filters', '.search-options', '.search-controls', '.search-actions',
          '.search-submit', '.search-button-container', '.search-button-wrapper',
          '.search-form-header', '.search-form-footer', '.search-form-body',
          '.search-form-section', '.search-form-group', '.search-form-field',
          '.search-form-input', '.search-form-select', '.search-form-button',
        ];

        let removedCount = 0;
        selectors.forEach(selector => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              if (el) {
                // حذف العنصر مباشرة من DOM
                el.remove();
                removedCount++;
              }
            });
          } catch (e) {
            console.log('Selector error:', selector, e);
          }
        });
        
        console.log('✅ Removed', removedCount, 'search elements from DOM');
      };

      // ======= 2. CSS قوي - display: none !important + إخفاء كامل =======
      const injectPowerfulCSS = () => {
        console.log('🎨 Injecting powerful CSS to hide search elements...');
        
        // إزالة أي أنماط سابقة
        const existingStyle = document.getElementById('goai-hide-search-styles');
        if (existingStyle) {
          existingStyle.remove();
        }
        
        // إنشاء عنصر style جديد مع قواعد CSS قوية
        const style = document.createElement('style');
        style.id = 'goai-hide-search-styles';
        style.textContent = \`
          /* إخفاء عناصر البحث العامة */
          header, nav, footer,
          .header, .navigation, .navbar, .top-bar, .footer,
          .search-form-container, .search-form, .search-card, .search-box, .search-wrapper,
          .booking-form, .flight-search-form, .flight-search, .search-panel, .search-widget,
          .flight-search-widget, .flight-booking-widget, .booking-widget, .booking-panel,
          #search-form, #search-card, #booking-form, #search-panel, #search-widget,
          #flight-search, #flight-booking, #booking-widget, #booking-panel,
          #tpwl-search, .tpwl-search, .tpwl-search-header, .tpwl-header, .tpwl-logo, .tpwl-logo-header,
          .tp-widget, .tp-search-form, .tp-form, .tp-search, .tp-widget-container,
          [class*="search"][class*="form"], [class*="search"][class*="card"], [class*="search"][class*="box"],
          [class*="search"][class*="panel"], [class*="search"][class*="widget"], [class*="booking"][class*="form"],
          [class*="booking"][class*="widget"], [class*="flight"][class*="search"], [class*="flight"][class*="booking"],
          [class*="tpwl-search"], [class*="tp-"][class*="search"], [class*="tp-"][class*="widget"],
          [id*="search"][id*="form"], [id*="search"][id*="card"], [id*="search"][id*="panel"],
          [id*="booking"][id*="form"], [id*="flight"][id*="search"],
          [data-testid*="search-form"], [data-testid*="search"], [data-testid*="booking"],
          [data-testid*="flight"], [data-testid*="search-card"], [data-testid*="search-panel"],
          form[class*="search"], div[class*="search-container"], section[class*="search"],
          div[class*="booking-container"], section[class*="booking"], div[class*="flight-search"],
          .flight-search-card, .flight-search-container, .search-results-header,
          .search-filters, .search-options, .search-controls, .search-actions,
          .search-submit, .search-button-container, .search-button-wrapper,
          .search-form-header, .search-form-footer, .search-form-body,
          .search-form-section, .search-form-group, .search-form-field,
          .search-form-input, .search-form-select, .search-form-button {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            height: 0 !important;
            width: 0 !important;
            max-height: 0 !important;
            max-width: 0 !important;
            overflow: hidden !important;
            position: absolute !important;
            pointer-events: none !important;
            clip: rect(0, 0, 0, 0) !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            left: -9999px !important;
            top: -9999px !important;
            z-index: -9999 !important;
          }
          
          /* إزالة الهوامش والحشوات من الجسم والـ HTML */
          body, html {
            padding-top: 0 !important;
            margin-top: 0 !important;
          }
          
          /* تحسين عرض نتائج البحث */
          .results-container, .tickets-container,
          #tpwl-tickets, .tpwl-tickets,
          [class*="results"], [id*="results"],
          .flight-results, .ticket-results,
          .flight-list, .ticket-list {
            margin-top: 0 !important;
            padding-top: 0 !important;
          }
          
          /* ضمان عدم ظهور أي عناصر مخفية */
          [style*="display: none"] {
            display: none !important;
          }
          
          /* تطبيق box-sizing على جميع العناصر */
          * {
            box-sizing: border-box;
          }
        \`;
        
        // إضافة الأنماط إلى رأس المستند
        document.head.appendChild(style);
        console.log('✅ Powerful CSS injection complete');
      };

      // ======= 3. JavaScript مستمر - مراقبة وإخفاء أي ظهور جديد =======
      const setupContinuousMonitoring = () => {
        console.log('👀 Setting up continuous monitoring for search elements...');
        
        // إنشاء مراقب تغييرات DOM
        const observer = new MutationObserver((mutations) => {
          let needsCleanup = false;
          
          // فحص التغييرات للعثور على عناصر البحث الجديدة
          mutations.forEach(mutation => {
            // فحص العناصر المضافة
            if (mutation.addedNodes && mutation.addedNodes.length > 0) {
              needsCleanup = true;
            }
            
            // فحص تغييرات السمات
            if (mutation.type === 'attributes') {
              const el = mutation.target;
              if (el && el.nodeType === 1) { // عنصر DOM
                // فحص ما إذا كان هذا عنصر بحث محتمل
                const className = el.className || '';
                const id = el.id || '';
                const tagName = el.tagName ? el.tagName.toLowerCase() : '';
                
                if (
                  className.includes('search') || 
                  className.includes('booking') || 
                  className.includes('flight') ||
                  id.includes('search') || 
                  id.includes('booking') || 
                  id.includes('flight') ||
                  tagName === 'form' ||
                  (el.getAttribute('data-testid') || '').includes('search')
                ) {
                  needsCleanup = true;
                }
              }
            }
          });
          
          // إذا تم اكتشاف عناصر جديدة محتملة، قم بتنظيف DOM
          if (needsCleanup) {
            removeSearchElements();
            injectPowerfulCSS();
          }
        });
        
        // بدء مراقبة كامل المستند مع خيارات مراقبة شاملة
        observer.observe(document.documentElement, {
          childList: true,       // مراقبة إضافة/إزالة العناصر الفرعية
          attributes: true,      // مراقبة تغييرات السمات
          characterData: true,   // مراقبة تغييرات النص
          subtree: true,         // مراقبة الشجرة الفرعية بأكملها
          attributeOldValue: true, // تتبع القيم القديمة للسمات
          attributeFilter: ['class', 'id', 'style', 'data-testid'] // مراقبة سمات محددة فقط
        });
        
        console.log('✅ Continuous monitoring setup complete');
        
        // تنفيذ التنظيف بشكل دوري للتأكد من عدم ظهور أي عناصر بحث
        const cleanupIntervals = [
          100, 300, 500, 1000, 2000, 3000, 5000, 10000, 15000, 30000, 60000 // بالمللي ثانية
        ];
        
        cleanupIntervals.forEach(interval => {
          setTimeout(() => {
            removeSearchElements();
            injectPowerfulCSS();
          }, interval);
        });
        
        // تنفيذ التنظيف بشكل مستمر كل 5 ثوانٍ
        setInterval(() => {
          removeSearchElements();
          injectPowerfulCSS();
        }, 5000);
      };

      // تنفيذ جميع استراتيجيات الإخفاء - حل Apple الاحترافي
      const hideSearchCard = () => {
        console.log('🍎 Apple-Grade Search Removal Initiated');
        
        // تطبيق فوري بدون تأخير
        immediateHide();
        injectAppleCSS();
        setupAppleObserver();
        
        // تطبيق متكرر للتأكد
        const intervals = [0, 100, 200, 300, 500, 1000, 2000, 3000, 5000];
        intervals.forEach(delay => {
          setTimeout(() => {
            // 1. الحل الجديد من Apple
            immediateHide();
            
            // 2. حذف العناصر المحددة في HTML
            const targetElements = [
              document.getElementById('searchHeader'),
              document.getElementById('tpwl-search'),
              document.querySelector('.tpwl-search-header'),
              document.querySelector('.tpwl-logo-header'),
              ...document.querySelectorAll('header'),
              ...document.querySelectorAll('[class*="search"]'),
              ...document.querySelectorAll('[id*="search"]'),
              ...document.querySelectorAll('form')
            ];
            
            targetElements.forEach(el => {
              if (el && el.parentNode) {
                el.parentNode.removeChild(el);
              }
            });
            
            // 3. تطبيق الحلول الأخرى
            try {
              applyViewportClipping();
              smartElementRemoval();
              advancedCSSHiding();
              removeSearchElements();
              injectPowerfulCSS();
            } catch (e) {
              console.log('Error in removal:', e);
            }
            
            // 4. Scroll إلى النتائج
            if (delay === 1000) {
              const tickets = document.getElementById('tpwl-tickets') || 
                            document.querySelector('[id*="ticket"]') ||
                            document.querySelector('[class*="ticket"]');
              if (tickets) {
                tickets.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                window.scrollTo(0, 400);
              }
            }
          }, delay);
        });
        
        // مراقبة مستمرة
        setupContinuousMonitoring();
        
        console.log('✅ Apple-Grade removal complete');
      };
      
      // تنفيذ الإخفاء عند تحميل الصفحة
      hideSearchCard();

      // إعداد وظيفة إرسال ارتفاع المحتوى إلى React Native
      const sendHeight = () => {
        const height = Math.max(
          document.documentElement.scrollHeight,
          document.documentElement.offsetHeight,
          document.body.scrollHeight,
          document.body.offsetHeight
        );
        
        window.ReactNativeWebView?.postMessage(JSON.stringify({
          type: 'HEIGHT_CHANGE',
          height: height
        }));
      };
      
      // إرسال الارتفاع بشكل دوري
      setInterval(sendHeight, 2000);

      window.addEventListener('load', function() {
        console.log('📄 Page loaded');
        sendHeight();
        hideSearchCard();
        window.ReactNativeWebView?.postMessage(JSON.stringify({
          type: 'PAGE_LOADED'
        }));
      });

      document.addEventListener('DOMContentLoaded', function() {
        console.log('📄 DOM loaded');
        sendHeight();
        hideSearchCard();
      });

      console.log('✅ Injection complete');
      true;
    })();
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      
      switch (data.type) {
        case 'HEIGHT_CHANGE':
          const newHeight = data.height || screenHeight;
          setWebViewHeight(Math.max(newHeight, screenHeight));
          break;
          
        case 'PAGE_LOADED':
          console.log('✅ Flight widget page loaded');
          setTimeout(() => setIsLoading(false), 500);
          break;
          
        case 'ERROR':
          console.error('❌ WebView error:', data.message);
          setHasError(true);
          setIsLoading(false);
          break;
      }
    } catch (error) {
      console.warn('Failed to parse WebView message:', error);
    }
  };

  const handleLoadEnd = () => {
    setTimeout(() => {
      if (isLoading) {
        setIsLoading(false);
      }
    }, 2000);
  };

  const handleError = () => {
    console.error('❌ WebView load error');
    setHasError(true);
    setIsLoading(false);
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    webViewRef.current?.reload();
  };

  const handleClose = () => {
    router.back();
  };

  const handleBackPress = async () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    } else {
      smartGoBack();
    }
  };

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
  };

  const route = params.origin && params.destination 
    ? `${params.origin} → ${params.destination}`
    : 'رحلات GOAI';

  if (hasError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />
        
        <AppleNavigationBar
          title={route}
          subtitle="خطأ في التحميل"
          onBackPress={handleBackPress}
        />
        <View style={{ height: 90 }} />

        <View style={styles.errorContainer}>
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            {isRTL ? 'حدث خطأ' : 'Error Occurred'}
          </Text>
          <Text style={[styles.errorMessage, { color: colors.secondaryText }]}>
            {isRTL 
              ? 'لم نتمكن من تحميل نتائج البحث'
              : 'Could not load search results'}
          </Text>
          
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]} 
            onPress={handleRetry}
          >
            <RefreshCw size={20} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>
              {isRTL ? 'إعادة المحاولة' : 'Retry'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <AppleNavigationBar
        title={route}
        subtitle="نتائج البحث"
        onBackPress={handleBackPress}
      />
      <View style={{ height: 90 }} />

      {isLoading && (
        <Animated.View 
          style={[
            styles.loadingOverlay,
            {
              opacity: spinnerAnim.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.5, 1, 0.5],
              }),
            },
          ]}
        >
          <View style={[styles.loadingCard, { backgroundColor: colors.card }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              {isRTL ? 'جاري البحث عن أفضل الرحلات...' : 'Searching for best flights...'}
            </Text>
          </View>
        </Animated.View>
      )}

      <Animated.View style={[styles.webViewContainer, { opacity: fadeAnim }]}>
        <View style={styles.webViewWrapper}>
          {/* طبقة إخفاء قوية للجزء العلوي */}
          <View style={[styles.topBlocker, { backgroundColor: colors.background }]} />
          
          {/* WebView مع إزاحة للأعلى */}
          <View style={{ flex: 1, marginTop: -350, paddingTop: 0 }}>
            <WebView
              ref={webViewRef}
              source={{ uri: buildFlightUrl() }}
              style={[styles.webView, { height: webViewHeight + 350 }]}
            injectedJavaScript={injectedJavaScript}
            injectedJavaScriptBeforeContentLoaded={`
              (function() {
                console.log('🍎 Early injection - Apple Grade');
                
                // حقن CSS قوي جداً قبل تحميل أي شيء
                const style = document.createElement('style');
                style.textContent = \`
                  /* إخفاء كامل من البداية */
                  #searchHeader,
                  .tpwl-search-header,
                  #tpwl-search,
                  .tpwl-logo-header,
                  header,
                  nav,
                  form,
                  [class*="search"],
                  [id*="search"],
                  body > *:first-child,
                  body > *:nth-child(2),
                  body > *:nth-child(3) {
                    display: none !important;
                    visibility: hidden !important;
                    height: 0 !important;
                    overflow: hidden !important;
                    opacity: 0 !important;
                    position: absolute !important;
                    left: -99999px !important;
                    top: -99999px !important;
                  }
                  
                  /* حجب الجزء العلوي */
                  body::before {
                    content: '';
                    position: fixed !important;
                    top: 0 !important;
                    left: 0 !important;
                    right: 0 !important;
                    height: 400px !important;
                    background: white !important;
                    z-index: 999999 !important;
                  }
                  
                  /* تحريك المحتوى */
                  body {
                    margin-top: -400px !important;
                    padding-top: 0 !important;
                  }
                  
                  #tpwl-tickets {
                    margin-top: 0 !important;
                    padding-top: 20px !important;
                  }
                \`;
                document.head.appendChild(style);
                
                // حذف فوري للعناصر
                const removeElements = () => {
                  ['searchHeader', 'tpwl-search'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.remove();
                  });
                  
                  document.querySelectorAll('header, .tpwl-search-header, .tpwl-logo-header, form').forEach(el => {
                    el.remove();
                  });
                };
                
                // تطبيق الحذف عدة مرات
                removeElements();
                setTimeout(removeElements, 10);
                setTimeout(removeElements, 50);
                setTimeout(removeElements, 100);
                setTimeout(removeElements, 200);
                
                // مراقب قوي
                const observer = new MutationObserver(() => {
                  removeElements();
                });
                observer.observe(document.documentElement, { 
                  childList: true, 
                  subtree: true 
                });
              })();
            `}
            onMessage={handleMessage}
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            onHttpError={handleError}
            onNavigationStateChange={handleNavigationStateChange}
            startInLoadingState={false}
            scrollEnabled={true}
            bounces={true}
            showsVerticalScrollIndicator={true}
            showsHorizontalScrollIndicator={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            mixedContentMode="always"
            allowsBackForwardNavigationGestures={false}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['https://*', 'http://*']}
            cacheEnabled={true}
            cacheMode="LOAD_DEFAULT"
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            contentInset={{ top: -350, left: 0, bottom: 0, right: 0 }}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
          />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  closeButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    zIndex: 1000,
  },
  loadingCard: {
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  webViewWrapper: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  topBlocker: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 400,
    backgroundColor: 'white',
    zIndex: 1000,
  },
});
