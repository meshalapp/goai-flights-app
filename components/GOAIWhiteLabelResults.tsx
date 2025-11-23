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
import { ArrowLeft, RefreshCw, AlertCircle, Plane, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

interface GOAIWhiteLabelResultsProps {
  url: string;
}

export default function GOAIWhiteLabelResults({ url }: GOAIWhiteLabelResultsProps) {
  const { colors, activeTheme } = useTheme();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultsDetected, setResultsDetected] = useState(false);
 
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
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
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

  // Smart hiding script specifically for GOAI White Label
  const goaiHideScript = `
    (function() {
      'use strict';
      console.log('🚀 GOAI White Label Results Mode: Initialized');
      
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
      
      // Prevent scroll to top (iOS bounce effect)
      document.addEventListener('touchmove', function(e) {
        if (window.scrollY <= 0) {
          e.preventDefault();
        }
      }, { passive: false });
      
      // Hide loading text at bottom
      const hideLoadingText = () => {
        const loadingSelectors = [
          '[class*="loading"]',
          '[class*="loader"]',
          '[id*="loading"]',
          '[id*="loader"]',
          'div:contains("جاري التحميل")',
          'div:contains("Loading")',
          '.loading-text',
          '.loader-text'
        ];
        
        loadingSelectors.forEach(selector => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              const text = el.textContent?.trim().toLowerCase();
              if (text && (text.includes('loading') || text.includes('جاري') || text.includes('تحميل'))) {
                el.style.display = 'none';
                el.style.visibility = 'hidden';
                el.style.opacity = '0';
                if (el.parentNode) {
                  el.parentNode.removeChild(el);
                }
              }
            });
          } catch (e) {}
        });
      };
      
      // Run multiple times to catch dynamic content
      hideLoadingText();
      setInterval(hideLoadingText, 500);
      
      // Strategy 1: Monitor for results and hide search when ready
      let hideAttempts = 0;
      const maxAttempts = 50;
      
      const checkAndHide = () => {
        hideAttempts++;
        
        // Check if results are loaded
        const results = document.querySelector('#tpwl-tickets, .tpwl-tickets, .tickets, .results');
        const hasResults = results && results.children && results.children.length > 0;
        
        if (hasResults) {
          console.log('✅ Results detected! Hiding search form permanently...');
          
          // Aggressive permanent removal
          const elementsToRemove = [
            '.tpwl-search-header',
            '#searchHeader',
            '.tpwl-logo-header',
            'header',
            '.header',
            '[class*="search-form"]',
            '[class*="search-widget"]'
          ];
          
          elementsToRemove.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              // Complete removal from DOM
              if (el.parentNode) {
                el.parentNode.removeChild(el);
              }
            });
          });
          
          // Replace body content with only results
          if (results && document.body) {
            // Save results
            const resultsClone = results.cloneNode(true);
            
            // Clear body
            document.body.innerHTML = '';
            
            // Add only results back
            document.body.appendChild(resultsClone);
            
            // Style body for full results view
            document.body.style.paddingTop = '0';
            document.body.style.marginTop = '0';
          }
          
          // Scroll to results
          if (results) {
            results.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // Add padding to compensate for removed headers
            results.style.paddingTop = '20px';
            results.style.marginTop = '0';
          }
          
          // Notify React Native
          window.ReactNativeWebView?.postMessage(JSON.stringify({
            type: 'results_ready',
            success: true
          }));
          
          // Stop checking
          clearInterval(checker);
          console.log('🎉 Search form hidden successfully!');
          
        } else if (hideAttempts >= maxAttempts) {
          console.log('⏱️ Max attempts reached');
          clearInterval(checker);
        }
      };
      
      // Start checking every 500ms
      const checker = setInterval(checkAndHide, 500);
      
      // Also check immediately
      checkAndHide();
      
      // Strategy 2: CSS override for full screen native experience
      const style = document.createElement('style');
      style.innerHTML = \`
        /* Remove all margins and padding from body */
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #FFFFFF !important;
          overflow-x: hidden !important;
          -webkit-overflow-scrolling: touch !important;
        }
        
        /* Hide all headers, search elements, and loading indicators */
        .tpwl-search-header,
        #searchHeader,
        .tpwl-logo-header,
        header,
        nav,
        footer,
        [class*="search-form"],
        [class*="search-widget"],
        [class*="loading"],
        [class*="loader"],
        [id*="loading"],
        [id*="loader"],
        .loading-text,
        .loader-text,
        .fade-out {
          display: none !important;
          height: 0 !important;
          opacity: 0 !important;
          visibility: hidden !important;
          position: absolute !important;
          top: -9999px !important;
        }
        
        /* Make results full screen - No top padding */
        #tpwl-tickets,
        .tpwl-tickets,
        .tickets,
        .results,
        main {
          margin: 0 !important;
          padding: 0 !important;
          width: 100vw !important;
          min-height: 100vh !important;
          background: #FFFFFF !important;
        }
        
        /* Style ticket cards for native feel */
        .ticket-card,
        [class*="ticket"],
        [class*="flight-card"] {
          margin: 8px !important;
          border-radius: 12px !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
        }
        
        /* Remove any black bars or dark backgrounds */
        * {
          background-color: transparent !important;
        }
        
        body, main, #tpwl-tickets {
          background: #FFFFFF !important;
        }
      \`;
      document.head.appendChild(style);
      
      // Strategy 3: Override the site's own hiding mechanism
      const originalAddClass = Element.prototype.classList.add;
      Element.prototype.classList.add = function(...classes) {
        // Don't allow fade-out to be removed
        if (this.id === 'searchHeader' || this.classList.contains('tpwl-search-header')) {
          if (!classes.includes('fade-out')) {
            originalAddClass.call(this, 'fade-out');
          }
        }
        return originalAddClass.apply(this, classes);
      };
      
      // Strategy 4: Force hide after page load
      window.addEventListener('load', () => {
        setTimeout(() => {
          const searchElements = document.querySelectorAll(
            '.tpwl-search-header, #searchHeader, .tpwl-logo-header'
          );
          searchElements.forEach(el => {
            el.style.display = 'none';
            el.remove();
          });
        }, 2000);
      });
      
      true;
    })();
  `;

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
    setResultsDetected(false);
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
      toValue: progress * 0.8, // Max 80% until results detected
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleLoadEnd = () => {
    // Don't immediately hide loading - wait for results
    setTimeout(() => {
      if (!resultsDetected) {
        // Give it more time to detect results
        setTimeout(() => {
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
        }, 2000);
      }
    }, 1000);
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'results_ready' && data.success) {
        setResultsDetected(true);
        setIsLoading(false);
        
        // Complete the progress animation
        Animated.sequence([
          Animated.timing(progressAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
        
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        console.log('✅ Results loaded and search form hidden');
      }
    } catch (e) {
      // Ignore parsing errors
    }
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

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          backgroundColor: '#FFFFFF',
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      {/* Full Screen WebView - No margins or padding */}
      <Animated.View 
        style={[
          styles.fullScreenWebView,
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
            injectedJavaScriptBeforeContentLoaded={goaiHideScript}
            injectedJavaScript={goaiHideScript}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            startInLoadingState={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1 GOAI-Mobile/2.0"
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

      {/* Close Button - Top Right Corner (X) */}
      {!isLoading && (
        <TouchableOpacity 
          onPress={handleBack} 
          style={styles.closeXButton}
          activeOpacity={0.7}
        >
          <View style={styles.closeXCircle}>
            <X size={20} color="#007AFF" strokeWidth={2.5} />
          </View>
        </TouchableOpacity>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <BlurView 
          intensity={100} 
          tint={activeTheme}
          style={styles.loadingOverlay}
        >
          <View style={styles.loadingContent}>
            <View style={styles.planeContainer}>
              <Animated.View
                style={[
                  styles.planeAnimation,
                  {
                    transform: [
                      {
                        translateX: progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-50, 50],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Plane size={32} color={colors.primary} />
              </Animated.View>
            </View>
            <ActivityIndicator size="large" color={colors.primary} style={{ marginBottom: 16 }} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              {resultsDetected ? 'جاري تحسين العرض...' : 'جاري البحث عن أفضل الرحلات...'}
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
  navigationBar: {
    paddingTop: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  blurHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 16,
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
    padding: 4,
  },
  backButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  closeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerRight: {
    width: 40,
    alignItems: 'center',
  },
  progressContainer: {
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  progressBar: {
    height: '100%',
  },
  fullScreenWebView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webViewContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  floatingHeaderBlur: {
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  floatingBackButton: {
    padding: 4,
  },
  floatingBackCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  minimalBackButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    zIndex: 9999,
  },
  minimalBackCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.05)',
  },
  closeXButton: {
    position: 'absolute',
    top: 50,
    right: 16,
    zIndex: 9999,
  },
  closeXCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 0, 0, 0.05)',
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
  planeContainer: {
    width: 100,
    height: 40,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planeAnimation: {
    position: 'absolute',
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
