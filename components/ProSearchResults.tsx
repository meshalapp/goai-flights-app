import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { BlurView } from 'expo-blur';
import { ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface ProSearchResultsProps {
  url: string;
}

export default function ProSearchResults({ url }: ProSearchResultsProps) {
  const { colors, activeTheme } = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const normalizedUrl = useMemo(() => {
    try {
      const urlObj = new URL(url);
      const params = urlObj.searchParams;
      params.set('lang', 'ar');
      params.set('locale', 'ar');
      params.set('language', 'ar');
      params.set('currency', 'SAR');
      urlObj.search = params.toString();
      return urlObj.toString();
    } catch (e) {
      return url;
    }
  }, [url]);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
    Animated.timing(progressAnim, {
      toValue: 0.3,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadProgress = ({ nativeEvent }: any) => {
    const progress = nativeEvent.progress;
    setProgress(progress);
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
    Animated.sequence([
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.back();
    });
  };

  const injectedJavaScript = `
    (function() {
      'use strict';
      console.log('🎯 GOAI Results-Only Mode + Ad Blocker: Initializing...');
      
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
      
      // Strategy 1: Immediate Hide on Load (Search Bar + Ads)
      const hideSearchImmediately = () => {
        const selectors = [
          // GOAI Flights specific selectors
          '.search-form-container',
          '.flight-search-form',
          '.search-section',
          '.search-wrapper',
          'div[class*="search"]',
          'section[class*="search"]',
          
          // Travelpayouts specific selectors
          '.tpwl-search-header',
          '#searchHeader',
          'header.tpwl-logo-header',
          '#tpwl-search',
          '.tp-search-form',
          
          // Generic search selectors
          '[class*="search-form"]',
          '[class*="search-bar"]',
          '[class*="SearchForm"]',
          '.search-widget',
          'header', 'nav', '.header', '.navigation',
          '[class*="Header"]', '[class*="header"]',
          '[class*="Search"]', '[class*="search"]',
          '[class*="Filter"]', '[class*="filter"]',
          '[class*="TopBar"]', '[class*="topbar"]',
          '[role="search"]', '[role="navigation"]',
          'form[action*="search"]',
          '#header', '#navigation', '#search',
          '.search-form', '.search-box',
          '.filters', '.filter-bar', '.sort-options',
          
          // Ad selectors
          '[class*="advertisement"]',
          '[class*="ad-"]',
          '[id*="ad-"]',
          '.ad-banner',
          '.ad-container',
          '[class*="popup"]',
          '[class*="modal"]',
          '[class*="overlay"]',
          '[class*="interstitial"]',
          'iframe[src*="ads"]',
          'iframe[src*="doubleclick"]',
          'iframe[src*="googlesyndication"]',
          '[class*="promo"]',
          '[class*="banner"]',
          '.city-travel-ad',
          '[data-ad]',
          '[data-advertisement]'
        ];
        
        selectors.forEach(selector => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              el.style.display = 'none !important';
              el.style.visibility = 'hidden !important';
              el.style.opacity = '0 !important';
              el.style.height = '0 !important';
              el.style.overflow = 'hidden !important';
              el.style.position = 'absolute !important';
              el.style.left = '-9999px !important';
              el.remove(); // Aggressive removal
            });
          } catch(e) {}
        });
      };
      
      // Strategy 2: CSS Injection for Permanent Hide
      const injectHideCSS = () => {
        const style = document.createElement('style');
        style.id = 'goai-hide-search-and-ads';
        style.innerHTML = \`
          /* Hide Travelpayouts search */
          .tpwl-search-header,
          #searchHeader,
          header.tpwl-logo-header,
          #tpwl-search,
          .tp-search-form,
          
          /* Hide all search elements */
          [class*="search-form"],
          [class*="search-bar"],
          [class*="SearchForm"],
          .search-widget,
          header, nav, .header, .navigation,
          [class*="Header"], [class*="header"],
          [class*="Search"], [class*="search"],
          [class*="Filter"], [class*="filter"],
          [class*="TopBar"], [class*="topbar"],
          [role="search"], [role="navigation"],
          form[action*="search"],
          #header, #navigation, #search,
          .search-form, .search-box,
          .filters, .filter-bar, .sort-options,
          
          /* Hide all ads and popups */
          [class*="advertisement"],
          [class*="ad-"],
          [id*="ad-"],
          .ad-banner,
          .ad-container,
          [class*="popup"],
          [class*="modal"],
          [class*="overlay"],
          [class*="interstitial"],
          iframe[src*="ads"],
          iframe[src*="doubleclick"],
          iframe[src*="googlesyndication"],
          [class*="promo"],
          [class*="banner"],
          .city-travel-ad,
          [data-ad],
          [data-advertisement],
          div[style*="position: fixed"][style*="z-index"],
          div[style*="position: absolute"][style*="z-index: 999"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            height: 0 !important;
            width: 0 !important;
            overflow: hidden !important;
            position: absolute !important;
            left: -9999px !important;
            top: -9999px !important;
            pointer-events: none !important;
            z-index: -9999 !important;
          }
          
          /* Ensure results take full space */
          #tpwl-tickets,
          .tpwl-tickets,
          main,
          .results,
          .flights,
          [class*="result"] {
            margin-top: 0 !important;
            padding-top: 20px !important;
          }
          
          /* Remove backdrop/overlay */
          body::before,
          body::after {
            display: none !important;
          }
        \`;
        
        if (!document.getElementById('goai-hide-search-and-ads')) {
          document.head.appendChild(style);
        }
      };
      
      // Strategy 3: MutationObserver to catch dynamic changes
      const setupObserver = () => {
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
              hideSearchImmediately();
            }
            if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
              const target = mutation.target;
              if (target.classList && 
                  (target.classList.contains('tpwl-search-header') ||
                   target.id === 'searchHeader' ||
                   target.id === 'tpwl-search' ||
                   target.tagName === 'HEADER')) {
                target.style.display = 'none !important';
                target.remove();
              }
            }
          });
        });
        
        observer.observe(document.body || document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class']
        });
        
        return observer;
      };
      
      // Strategy 4: Periodic Check and Hide
      const startPeriodicHide = () => {
        let checkCount = 0;
        const maxChecks = 50;
        
        const interval = setInterval(() => {
          hideSearchImmediately();
          checkCount++;
          
          // Check if results are loaded
          const results = document.querySelector('#tpwl-tickets, .tpwl-tickets, .results, .flights');
          if (results && results.children.length > 0) {
            console.log('✅ Results loaded - search bar permanently hidden');
            hideSearchImmediately();
            
            // Extra aggressive hide after results
            setTimeout(hideSearchImmediately, 500);
            setTimeout(hideSearchImmediately, 1000);
            setTimeout(hideSearchImmediately, 2000);
          }
          
          if (checkCount >= maxChecks) {
            clearInterval(interval);
            console.log('⏱️ Periodic hide completed');
          }
        }, 200);
        
        return interval;
      };
      
      // Strategy 5: Override show functions
      const overrideShowFunctions = () => {
        // Override jQuery show if it exists
        if (typeof $ !== 'undefined' && $.fn) {
          const originalShow = $.fn.show;
          $.fn.show = function() {
            const isSearchElement = this.is('.tpwl-search-header, #searchHeader, #tpwl-search, header');
            if (isSearchElement) {
              console.log('🚫 Blocked jQuery show() on search element');
              return this;
            }
            return originalShow.apply(this, arguments);
          };
        }
        
        // Override native display changes
        const originalSetAttribute = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function(name, value) {
          if (name === 'style' && 
              (this.classList?.contains('tpwl-search-header') ||
               this.id === 'searchHeader' ||
               this.id === 'tpwl-search' ||
               this.tagName === 'HEADER')) {
            if (value.includes('display') && !value.includes('none')) {
              console.log('🚫 Blocked display change on search element');
              return;
            }
          }
          return originalSetAttribute.call(this, name, value);
        };
      };
      
      // Initialize all strategies
      const init = () => {
        console.log('🚀 GOAI Results-Only Mode: Executing all strategies');
        
        // Apply all strategies
        injectHideCSS();
        hideSearchImmediately();
        setupObserver();
        startPeriodicHide();
        overrideShowFunctions();
        
        // Extra hide attempts at different timings
        setTimeout(hideSearchImmediately, 0);
        setTimeout(hideSearchImmediately, 100);
        setTimeout(hideSearchImmediately, 300);
        setTimeout(hideSearchImmediately, 500);
        setTimeout(hideSearchImmediately, 1000);
        setTimeout(hideSearchImmediately, 2000);
        setTimeout(hideSearchImmediately, 3000);
        setTimeout(hideSearchImmediately, 5000);
        
        // Scroll to results
        setTimeout(() => {
          const results = document.querySelector('#tpwl-tickets, .tpwl-tickets, .results, .flights');
          if (results) {
            results.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 1000);
      };
      
      // Start immediately
      init();
      
      // Also init on various events
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      }
      window.addEventListener('load', init);
      
      // Return true for WebView
      true;
    })();
  `;

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          backgroundColor: colors.background,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Custom Header */}
      <BlurView intensity={80} tint={activeTheme} style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          نتائج البحث
        </Text>
        <View style={styles.headerRight} />
      </BlurView>

      {/* Progress Bar */}
      {isLoading && (
        <Animated.View style={styles.progressContainer}>
          <Animated.View 
            style={[
              styles.progressBar,
              { 
                backgroundColor: colors.primary,
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%']
                })
              }
            ]} 
          />
        </Animated.View>
      )}

      {/* WebView Container */}
      <Animated.View 
        style={[
          styles.webViewContainer,
          { transform: [{ scale: scaleAnim }] }
        ]}
      >
        {!hasError ? (
          <WebView
            source={{ uri: normalizedUrl }}
            style={styles.webView}
            onLoadStart={handleLoadStart}
            onLoadProgress={handleLoadProgress}
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            injectedJavaScriptBeforeContentLoaded={injectedJavaScript}
            injectedJavaScript={injectedJavaScript}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            startInLoadingState={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
          />
        ) : (
          <View style={[styles.errorContainer, { backgroundColor: colors.card }]}>
            <AlertCircle size={48} color={colors.danger || '#FF3B30'} />
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              حدث خطأ في التحميل
            </Text>
            <Text style={[styles.errorMessage, { color: colors.placeholder }]}>
              لم نتمكن من تحميل نتائج البحث. يرجى المحاولة مرة أخرى.
            </Text>
            <TouchableOpacity 
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                setHasError(false);
                setIsLoading(true);
              }}
            >
              <RefreshCw size={20} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* Loading Overlay */}
      {isLoading && (
        <BlurView 
          intensity={100} 
          tint={activeTheme}
          style={styles.loadingOverlay}
        >
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              جاري البحث عن أفضل الرحلات...
            </Text>
            <Text style={[styles.loadingSubtext, { color: colors.placeholder }]}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
        </BlurView>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerRight: {
    width: 40,
  },
  progressContainer: {
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  progressBar: {
    height: '100%',
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 20,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    margin: 20,
    borderRadius: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 30,
    gap: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
