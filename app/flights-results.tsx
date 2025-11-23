import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { View, ActivityIndicator, Text, StyleSheet, TouchableOpacity } from "react-native";
import { WebView } from "react-native-webview";
import useSmartNavigation from "@/hooks/useSmartNavigation";
import { useTheme } from "@/providers/ThemeProvider";
import AppleNavigationBar from "@/components/AppleNavigationBar";
import { Home } from "lucide-react-native";

export default function FlightResultsScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const webViewRef = useRef<any>(null);
  const { colors } = useTheme();
  
  // 🧠 Smart Navigation Integration
  const { registerWebView, unregisterWebView, smartGoBack } = useSmartNavigation({
    enableHaptics: true,
    enableAnalytics: true,
    fallbackRoute: '/(tabs)'
  });

  // 🔄 WebView Lifecycle Management
  useEffect(() => {
    return () => {
      // Cleanup WebView registration on unmount
      unregisterWebView();
    };
  }, [unregisterWebView]);
  
  // Debug logging
  console.log('📱 Received params:', params);

  const {
    origin,
    destination,
    date,
    returnDate,
    adults = "1",
    locale: receivedLocale,
    currency: receivedCurrency
  } = params;

  // CRITICAL FIX: Ensure locale and currency are properly received and used
  const actualLocale = String(receivedLocale || 'en');
  const actualCurrency = String(receivedCurrency || 'USD');
  
  console.log('🔍 Language from app:', actualLocale);
  console.log('💰 Currency from app:', actualCurrency);

  // Build URL with COMPLETE parameters - CTO Level (Arabic Only)
  const finalURL = `https://flights.goaiapp.com?hide_search=1&from_app=1&lang=ar&locale=ar&language=ar&currency=SAR&origin_iata=${origin}&destination_iata=${destination}&depart_date=${date}&return_date=${returnDate || ""}&adults=${adults}&children=0&infants=0&trip_class=0`;

  console.log('🚀 Final URL:', finalURL);
  console.log('✅ URL params: locale=' + actualLocale + ', currency=' + actualCurrency);

  // CTO Professional Solution - Complete Integration
  const professionalIntegration = `
    (function() {
      console.log('🎯 GOAI WL Professional Integration - Arabic/SAR Only');
      
      // 1. FORCE ARABIC LANGUAGE & SAR CURRENCY ONLY
      const forceArabicLanguage = () => {
        // Set document to Arabic RTL
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
        document.body?.setAttribute('data-lang', 'ar');
        
        // Update Travelpayouts configuration - Arabic Only
        if (window.TPWL_CONFIGURATION) {
          window.TPWL_CONFIGURATION.locale = 'ar';
          window.TPWL_CONFIGURATION.currency = 'SAR';
          window.TPWL_CONFIGURATION.hideSearchPanel = true;
        }
        
        // Update any global configs - Arabic Only
        if (window.TPWidgetApp) {
          window.TPWidgetApp.locale = 'ar';
          window.TPWidgetApp.currency = 'SAR';
        }
        
        // Force URL update to Arabic
        const currentUrl = new URL(window.location.href);
        let needsReload = false;
        
        if (currentUrl.searchParams.get('locale') !== 'ar') {
          currentUrl.searchParams.set('locale', 'ar');
          needsReload = true;
        }
        
        if (currentUrl.searchParams.get('currency') !== 'SAR') {
          currentUrl.searchParams.set('currency', 'SAR');
          needsReload = true;
        }
        
        if (needsReload && !window.hasReloaded) {
          window.hasReloaded = true;
          window.location.replace(currentUrl.toString());
          return;
        }
      };
      
      // 2. GOAI WL PROFESSIONAL SEARCH CARD HIDING
      const hideSearchProfessionally = () => {
        // Create style element for permanent hiding - GOAI WL Method
        const style = document.createElement('style');
        style.innerHTML = \`
          /* GOAI WL Professional Hiding */
          .tpwl-header,
          .tpwl-search-header,
          #tpwl-search,
          header.tpwl-search-header,
          [class*="header"],
          [class*="search-form"],
          [class*="search-panel"],
          #searchHeader,
          .tpwl-logo-header,
          header,
          nav,
          form,
          [class*="search"],
          [id*="search"],
          .tp-search-form,
          .search-form {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            height: 0 !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
            position: absolute !important;
            top: -9999px !important;
            left: -9999px !important;
            pointer-events: none !important;
            z-index: -1 !important;
          }
          
          /* Remove all top spacing - GOAI WL Method */
          #tpwl-tickets,
          main,
          .tpwl-container,
          [class*="container"],
          body {
            margin-top: 0 !important;
            padding-top: 0 !important;
          }
          
          /* Ensure tickets appear immediately */
          .tpwl-ticket,
          [class*="ticket"],
          [class*="flight"],
          [class*="result"] {
            margin-top: 0 !important;
          }
          
          /* Hide loaders */
          .tpwl-preloader,
          .tpwl-loader,
          .loader,
          .loading,
          #loading {
            display: none !important;
          }
          
          /* Arabic RTL Support */
          body[data-lang="ar"] {
            direction: rtl !important;
          }
        \`;
        document.head.appendChild(style);
        
        // Direct element removal
        const elementsToRemove = [
          '#searchHeader',
          '.tpwl-search-header',
          '#tpwl-search',
          '.tpwl-logo-header',
          'header',
          'form[class*="search"]'
        ];
        
        elementsToRemove.forEach(selector => {
          document.querySelectorAll(selector).forEach(el => {
            el.remove();
          });
        });
      };
      
      // 3. EXECUTE IMMEDIATELY - ARABIC ONLY
      forceArabicLanguage();
      hideSearchProfessionally();
      
      // 4. CONTINUOUS MONITORING
      const interval = setInterval(() => {
        hideSearchProfessionally();
      }, 100);
      
      setTimeout(() => clearInterval(interval), 3000);
      
      // 5. MUTATION OBSERVER
      const observer = new MutationObserver(() => {
        hideSearchProfessionally();
      });
      
      if (document.body) {
        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
      }
      
      // 6. NOTIFY APP - ARABIC CONFIGURATION
      window.ReactNativeWebView?.postMessage(JSON.stringify({ 
        type: 'PAGE_READY',
        locale: 'ar',
        currency: 'SAR',
        hideSearchCard: true,
        direction: 'ltr'
      }));
      
      console.log('✅ GOAI WL Arabic Integration Complete');
    })();
    true;
  `;

  // Auto-hide loading after timeout - 2 seconds MAX
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('⏰ Force hiding loader - 2s timeout');
      setLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
  };

  const handleBackPress = () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    } else {
      smartGoBack();
    }
  };

  const handleHomePress = () => {
    router.replace('/(tabs)');
  };

  const route = `${origin} → ${destination}`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppleNavigationBar
        title={route}
        subtitle="نتائج البحث"
        onBackPress={handleBackPress}
        rightComponent={
          <TouchableOpacity
            onPress={handleHomePress}
            activeOpacity={0.6}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ justifyContent: 'center', alignItems: 'flex-start', width: 44, height: 44 }}
          >
            <Home size={22} color="#007AFF" strokeWidth={2} />
          </TouchableOpacity>
        }
      />
      {loading && (
        <View style={[
          styles.loadingContainer,
          { backgroundColor: colors.background }
        ]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.secondaryText }]}>
            جاري تحميل النتائج...
          </Text>
        </View>
      )}



      <WebView
        ref={webViewRef}
        source={{ 
          uri: finalURL,
          headers: {
            'Accept-Language': actualLocale === 'ar' ? 'ar-SA,ar;q=0.9' : 'en-US,en;q=0.9',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'User-Agent': 'GOAI-App/1.0'
          }
        }}
        style={{ flex: 1 }}
        onLoadStart={() => {
          console.log('🔄 WebView loading started');
        }}
        onLoadEnd={() => {
          console.log('✅ WebView loaded');
          if (webViewRef.current) {
            registerWebView(webViewRef.current);
          }
          setTimeout(() => setLoading(false), 300);
        }}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'PAGE_READY') {
              console.log('📱 Page ready signal received');
              setLoading(false);
            }
          } catch (e) {}
        }}
        startInLoadingState={false}
        injectedJavaScriptBeforeContentLoaded={professionalIntegration}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
