import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Animated,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { BlurView } from 'expo-blur';
import { ArrowLeft, RefreshCw, AlertCircle, Plane } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface AppleStyleResultsProps {
  url: string;
}

export default function AppleStyleResults({ url }: AppleStyleResultsProps) {
  const { colors, activeTheme } = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'preparing' | 'loading' | 'hiding' | 'ready'>('preparing');
 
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
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const webViewRef = useRef<WebView>(null);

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

  // Apple-style approach: Aggressive hiding with multiple strategies
  const appleStyleHideScript = `
    (function() {
      'use strict';
      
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
      
      // GOAI White Label specific - Wait for results then hide search
      console.log('🎯 GOAI Results Monitor: Starting aggressive hide mode');
      
      // Phase 1: Immediate CSS injection before anything loads
      const injectCriticalCSS = () => {
        const criticalStyle = document.createElement('style');
        criticalStyle.id = 'apple-critical-hide';
        criticalStyle.innerHTML = \`
          /* Critical: Hide everything except results */
          body > *:not(#tpwl-tickets):not(.tpwl-tickets):not([class*="result"]) {
            display: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
            position: absolute !important;
            left: -99999px !important;
          }
          
          /* Specifically target GOAI search form */
          .search-form-container,
          .flight-search-form,
          .search-section,
          .search-wrapper,
          div[class*="search"],
          section[class*="search"],
          header,
          nav,
          .header,
          .navigation,
          form {
            display: none !important;
            height: 0 !important;
            overflow: hidden !important;
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
            position: fixed !important;
            top: -99999px !important;
            left: -99999px !important;
            z-index: -99999 !important;
            transform: scale(0) !important;
          }
          
          /* Ensure results are visible */
          #tpwl-tickets,
          .tpwl-tickets,
          [class*="result"],
          [class*="flight"] {
            display: block !important;
            opacity: 1 !important;
            visibility: visible !important;
            position: relative !important;
            margin-top: 0 !important;
            padding-top: 20px !important;
          }
          
          /* Remove all transitions to prevent flashing */
          * {
            transition: none !important;
            animation: none !important;
          }
        \`;
        
        // Insert at the very beginning of head
        const head = document.head || document.getElementsByTagName('head')[0];
        if (head.firstChild) {
          head.insertBefore(criticalStyle, head.firstChild);
        } else {
          head.appendChild(criticalStyle);
        }
      };
      
      // Phase 2: DOM manipulation
      const manipulateDOM = () => {
        // Find and remove search elements
        const searchSelectors = [
          '.search-form-container',
          '.flight-search-form', 
          '.search-section',
          '.search-wrapper',
          'div[class*="search"]',
          'section[class*="search"]',
          'header',
          'nav',
          'form'
        ];
        
        searchSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            // Apple-style: Complete removal from DOM
            if (el.parentNode) {
              el.parentNode.removeChild(el);
            }
          });
        });
        
        // Find results and make them the only visible content
        const results = document.querySelector('#tpwl-tickets, .tpwl-tickets, [class*="result"]');
        if (results) {
          // Clear everything else
          document.body.innerHTML = '';
          document.body.appendChild(results);
          
          // Ensure results are at top
          results.style.marginTop = '0';
          results.style.paddingTop = '20px';
        }
      };
      
      // Phase 3: Intercept all network requests that might load search UI
      const interceptRequests = () => {
        // Override fetch to block search-related requests
        const originalFetch = window.fetch;
        window.fetch = function(...args) {
          const url = args[0];
          if (typeof url === 'string' && 
              (url.includes('search-form') || 
               url.includes('search-widget') ||
               url.includes('header'))) {
            // Return empty response for search-related requests
            return Promise.resolve(new Response('', { status: 204 }));
          }
          return originalFetch.apply(this, args);
        };
        
        // Override XMLHttpRequest
        const originalOpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function(method, url) {
          if (typeof url === 'string' && 
              (url.includes('search-form') || 
               url.includes('search-widget'))) {
            // Block the request
            return;
          }
          return originalOpen.apply(this, arguments);
        };
      };
      
      // Phase 4: Continuous monitoring and enforcement
      const enforceHiding = () => {
        // Use requestAnimationFrame for smooth enforcement
        const enforce = () => {
          const searchElements = document.querySelectorAll(
            'header, nav, form, [class*="search"], [id*="search"]'
          );
          
          searchElements.forEach(el => {
            el.style.cssText = 'display: none !important; opacity: 0 !important; visibility: hidden !important;';
            if (el.parentNode) {
              el.parentNode.removeChild(el);
            }
          });
          
          requestAnimationFrame(enforce);
        };
        
        requestAnimationFrame(enforce);
      };
      
      // Phase 5: Override all visibility methods
      const overrideVisibilityMethods = () => {
        // Block style changes
        const originalSetAttribute = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function(name, value) {
          if (name === 'style' || name === 'class') {
            const isSearchElement = 
              this.className?.includes('search') ||
              this.id?.includes('search') ||
              this.tagName === 'HEADER' ||
              this.tagName === 'NAV' ||
              this.tagName === 'FORM';
            
            if (isSearchElement) {
              return; // Block the change
            }
          }
          return originalSetAttribute.call(this, name, value);
        };
        
        // Block classList changes
        const originalAdd = DOMTokenList.prototype.add;
        DOMTokenList.prototype.add = function(...tokens) {
          if (this.parentElement?.tagName === 'HEADER' ||
              this.parentElement?.tagName === 'NAV' ||
              this.parentElement?.tagName === 'FORM') {
            return; // Block the change
          }
          return originalAdd.apply(this, tokens);
        };
      };
      
      // Execute all phases
      const init = () => {
        console.log('🍎 Apple-style hiding: Initiating all phases');
        
        // Execute immediately
        injectCriticalCSS();
        interceptRequests();
        overrideVisibilityMethods();
        
        // Execute after DOM is ready
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
            manipulateDOM();
            enforceHiding();
          });
        } else {
          manipulateDOM();
          enforceHiding();
        }
        
        // Additional enforcement at different timings
        setTimeout(manipulateDOM, 0);
        setTimeout(manipulateDOM, 100);
        setTimeout(manipulateDOM, 500);
        setTimeout(manipulateDOM, 1000);
        
        // Notify that hiding is complete
        setTimeout(() => {
          window.ReactNativeWebView?.postMessage(JSON.stringify({
            type: 'hiding_complete',
            success: true
          }));
        }, 1500);
      };
      
      // Start immediately
      init();
      
      // Also reinit on any navigation
      window.addEventListener('popstate', init);
      window.addEventListener('pushstate', init);
      window.addEventListener('replacestate', init);
      
      true;
    })();
  `;

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
    setPhase('loading');
    Animated.timing(progressAnim, {
      toValue: 0.3,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadProgress = ({ nativeEvent }: any) => {
    const progress = nativeEvent.progress;
    setProgress(progress);
    
    if (progress > 0.5) {
      setPhase('hiding');
    }
    
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadEnd = () => {
    setTimeout(() => {
      setIsLoading(false);
      setPhase('ready');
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
    }, 1000); // Give time for hiding script to work
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'hiding_complete' && data.success) {
        setPhase('ready');
        console.log('✅ Search form hidden successfully');
      }
    } catch (e) {
      // Ignore parsing errors
    }
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    setPhase('ready');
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

  const getPhaseMessage = () => {
    switch (phase) {
      case 'preparing':
        return 'جاري التحضير...';
      case 'loading':
        return 'جاري تحميل النتائج...';
      case 'hiding':
        return 'جاري تحسين العرض...';
      case 'ready':
        return 'النتائج جاهزة';
      default:
        return 'جاري المعالجة...';
    }
  };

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
            ref={webViewRef}
            source={{ uri: normalizedUrl }}
            style={styles.webView}
            onLoadStart={handleLoadStart}
            onLoadProgress={handleLoadProgress}
            onLoadEnd={handleLoadEnd}
            onError={handleError}
            onMessage={handleMessage}
            injectedJavaScriptBeforeContentLoaded={appleStyleHideScript}
            injectedJavaScript={appleStyleHideScript}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            startInLoadingState={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1 GOAI/1.0"
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['*']}
            mixedContentMode="always"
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
                webViewRef.current?.reload();
              }}
            >
              <RefreshCw size={20} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* Loading Overlay with Phase Messages */}
      {isLoading && (
        <BlurView 
          intensity={100} 
          tint={activeTheme}
          style={styles.loadingOverlay}
        >
          <View style={styles.loadingContent}>
            <View style={styles.planeAnimation}>
              <Plane size={40} color={colors.primary} />
            </View>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              {getPhaseMessage()}
            </Text>
            <Text style={[styles.loadingSubtext, { color: colors.placeholder }]}>
              {Math.round(progress * 100)}%
            </Text>
            <View style={styles.phaseIndicator}>
              <View style={[styles.phaseDot, phase === 'preparing' && styles.phaseDotActive, { backgroundColor: phase === 'preparing' ? colors.primary : colors.placeholder }]} />
              <View style={[styles.phaseDot, phase === 'loading' && styles.phaseDotActive, { backgroundColor: phase === 'loading' ? colors.primary : colors.placeholder }]} />
              <View style={[styles.phaseDot, phase === 'hiding' && styles.phaseDotActive, { backgroundColor: phase === 'hiding' ? colors.primary : colors.placeholder }]} />
              <View style={[styles.phaseDot, phase === 'ready' && styles.phaseDotActive, { backgroundColor: phase === 'ready' ? colors.primary : colors.placeholder }]} />
            </View>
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
  planeAnimation: {
    marginBottom: 20,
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
  phaseIndicator: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  phaseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  phaseDotActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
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
