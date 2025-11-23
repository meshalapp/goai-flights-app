import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Easing,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import NavigationBar from './NavigationBar';
import { useRetry } from '@/hooks/useRetry';
import { 
  Plane,
  MapPin,
  Calendar,
  Users,
  Sparkles,
  RefreshCw,
  AlertCircle,
} from 'lucide-react-native';

function buildHTMLContent(url: string): string {
  try {
    console.log('🔧 Building HTML with URL:', url);
    
    const cleanUrl = url.replace('file:///android_asset/', 'https://temp.local/').replace('file:///travelpayouts', 'https://temp.local');
    const urlObj = new URL(cleanUrl);
    const params = urlObj.searchParams;
    
    const lang = 'ar';
    const currency = 'SAR';
    const theme = params.get('theme') || 'light';
    const isRTL = true;
    
    const originIata = params.get('origin_iata') || '';
    const destinationIata = params.get('destination_iata') || '';
    const departDate = params.get('depart_date') || '';
    const returnDate = params.get('return_date') || '';
    const adults = params.get('adults') || '1';
    const children = params.get('children') || '0';
    const infants = params.get('infants') || '0';
    const tripClass = params.get('trip_class') || 'economy';
    
    console.log('🔧 Building HTML with params:', {
      lang, currency, theme,
      origin: originIata,
      destination: destinationIata,
      departDate, returnDate,
      adults, children, infants, tripClass
    });
    
    if (!originIata || !destinationIata || !departDate) {
      console.error('❌ Missing required parameters:', { originIata, destinationIata, departDate });
    }

    const loadingTexts: { [key: string]: string } = {
      en: 'Loading flights...',
      ar: 'جاري تحميل الرحلات...',
      es: 'Cargando vuelos...',
      fr: 'Chargement des vols...'
    };

    return `
<!DOCTYPE html>
<html lang="${lang}" dir="${isRTL ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>GOAI Flights</title>
  <style>
    * { 
      margin: 0; 
      padding: 0; 
      box-sizing: border-box; 
      -webkit-tap-highlight-color: transparent;
    }
    
    html, body {
      height: 100%;
      width: 100%;
      overflow-x: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif;
      background: #F8F9FA;
      ${theme === 'dark' ? 'background: #0f0f0f; color: #eee;' : ''}
    }
    
    #loadingScreen {
      position: fixed;
      inset: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      transition: opacity 0.5s ease;
    }
    
    #loadingScreen.hidden {
      opacity: 0;
      pointer-events: none;
    }
    
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    .loadingText {
      color: white;
      font-size: 18px;
      font-weight: 600;
      margin-top: 20px;
      text-align: center;
    }
    
    #tpwl-search, #tpwl-tickets {
      width: 100%;
    }
    
    .tpwl-logo-header, .tpwl-search-header, .tpwl-header, .tpwl-footer, header, footer {
      display: none !important;
    }
    
    #tpwl-tickets {
      padding: 8px;
      background: #F8F9FA !important;
      min-height: 100vh;
    }
  </style>
</head>
<body>

<div id="loadingScreen">
  <div class="spinner"></div>
  <div class="loadingText">${loadingTexts[lang] || loadingTexts.en}</div>
</div>

<div id="tpwl-search"></div>
<div id="tpwl-tickets"></div>

<script>
(function() {
  'use strict';
  console.log('🚀 GOAI Flights - Professional Integration v3.0');
  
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
  
  const config = {
    lang: '${lang}',
    currency: '${currency}',
    theme: '${theme}',
    originIata: '${originIata}',
    destinationIata: '${destinationIata}',
    departDate: '${departDate}',
    returnDate: '${returnDate}',
    adults: '${adults}',
    children: '${children}',
    infants: '${infants}',
    tripClass: '${tripClass}'
  };
  
  console.log('⚙️ Configuration:', config);
  console.log('📋 Parsed from URL params');
  
  if (!config.originIata || !config.destinationIata || !config.departDate) {
    console.error('❌ Missing required search parameters:', config);
    
    const errorMsg = document.createElement('div');
    errorMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 20px; background: white; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); text-align: center; max-width: 300px;';
    errorMsg.innerHTML = '<p style="font-size: 18px; font-weight: 600; color: #e53e3e; margin-bottom: 8px;">⚠️ خطأ</p><p style="font-size: 14px; color: #4a5568;">معلومات البحث غير كاملة</p>';
    document.body.appendChild(errorMsg);
    
    document.getElementById('loadingScreen').classList.add('hidden');
    return;
  }
  
  window.TPWL_CONFIGURATION = {
    locale: config.lang,
    currency: config.currency,
    resultsURL: "https://flights.goaiapp.com",
    marker: "650",
    powered_by: false
  };
  
  console.log('⚙️ TPWL_CONFIGURATION set:', window.TPWL_CONFIGURATION);
  
  let tpwlExtraValue = null;
  Object.defineProperty(window, 'TPWL_EXTRA', {
    get() { return tpwlExtraValue; },
    set(value) {
      if (value) {
        value.locale = config.lang;
        value.currency = config.currency;
        console.log('🔧 TPWL_EXTRA forced:', { locale: value.locale, currency: value.currency });
      }
      tpwlExtraValue = value;
    },
    configurable: true,
    enumerable: true
  });
  
  const script = document.createElement("script");
  script.async = 1;
  script.type = "module";
  script.src = "https://tpwdg.com/wl_web/main.js?wl_id=650";
  
  script.onload = function() {
    console.log('✅ Widget script loaded');
    
    const forceInterval = setInterval(() => {
      if (window.TPWL_EXTRA) {
        window.TPWL_EXTRA.locale = config.lang;
        window.TPWL_EXTRA.currency = config.currency;
      }
      if (window.TPWL_CONFIGURATION) {
        window.TPWL_CONFIGURATION.locale = config.lang;
        window.TPWL_CONFIGURATION.currency = config.currency;
      }
    }, 100);
    
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'WIDGET_LOADED',
        locale: config.lang,
        currency: config.currency
      }));
    }
    
    setTimeout(() => clearInterval(forceInterval), 10000);
    
    waitAndFill();
  };
  
  script.onerror = function() {
    console.error('❌ Failed to load widget');
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'WIDGET_ERROR',
        message: 'Failed to load widget script'
      }));
    }
  };
  
  document.head.appendChild(script);
  
  function formatDate(d) {
    if (!d || d.length !== 8) return '';
    return d.slice(0,4) + '-' + d.slice(4,6) + '-' + d.slice(6,8);
  }
  
  function waitAndFill() {
    let tries = 0;
    const check = setInterval(() => {
      tries++;
      
      if (window.TPWidgetApp && window.TPWidgetApp.searchForm) {
        clearInterval(check);
        console.log('✅ Widget ready, filling form...');
        
        setTimeout(() => {
          try {
            const form = window.TPWidgetApp.searchForm;
            
            if (config.originIata) {
              form.setOrigin(config.originIata);
              console.log('✓ Origin set:', config.originIata);
            }
            
            if (config.destinationIata) {
              form.setDestination(config.destinationIata);
              console.log('✓ Destination set:', config.destinationIata);
            }
            
            const deptDate = formatDate(config.departDate);
            if (deptDate) {
              form.setDepartDate(deptDate);
              console.log('✓ Depart date set:', deptDate);
            }
            
            const retDate = formatDate(config.returnDate);
            if (retDate) {
              form.setReturnDate(retDate);
              console.log('✓ Return date set:', retDate);
            }
            
            form.setPassengers({
              adults: parseInt(config.adults) || 1,
              children: parseInt(config.children) || 0,
              infants: parseInt(config.infants) || 0
            });
            console.log('✓ Passengers set');
            
            form.setCabin(config.tripClass);
            console.log('✓ Cabin class set:', config.tripClass);
            
            console.log('✅ Form filled successfully');
            
            setTimeout(() => {
              form.submit();
              console.log('🔍 Search submitted');
              
              let checks = 0;
              const monitor = setInterval(() => {
                checks++;
                const tickets = document.querySelector('#tpwl-tickets');
                const loadingScreen = document.getElementById('loadingScreen');
                
                if (tickets) {
                  const hasChildren = tickets.children.length > 0;
                  const hasText = tickets.innerText && tickets.innerText.trim().length > 50;
                  const hasResults = hasChildren || hasText;
                  
                  if (hasResults) {
                    console.log('✅ Results loaded - Children:', tickets.children.length);
                    
                    if (loadingScreen) {
                      loadingScreen.classList.add('hidden');
                    }
                    
                    const searchForm = document.querySelector('#tpwl-search');
                    if (searchForm) {
                      searchForm.style.display = 'none';
                      searchForm.style.height = '0';
                      searchForm.style.overflow = 'hidden';
                    }
                    
                    if (window.ReactNativeWebView) {
                      window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'RESULTS_LOADED',
                        locale: config.lang,
                        currency: config.currency,
                        resultsCount: tickets.children.length
                      }));
                    }
                    
                    clearInterval(monitor);
                  }
                }
                
                if (checks > 30) {
                  console.warn('⏱️ Results monitoring timeout after 15 seconds');
                  clearInterval(monitor);
                  if (loadingScreen) {
                    loadingScreen.classList.add('hidden');
                  }
                  
                  if (window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                      type: 'RESULTS_LOADED',
                      locale: config.lang,
                      currency: config.currency,
                      resultsCount: 0,
                      timeout: true
                    }));
                  }
                }
              }, 500);
            }, 1500);
          } catch (e) {
            console.error('❌ Fill error:', e);
            document.getElementById('loadingScreen').classList.add('hidden');
          }
        }, 1000);
      }
      
      if (tries > 40) {
        clearInterval(check);
        console.warn('⏱️ Widget initialization timeout');
        document.getElementById('loadingScreen').classList.add('hidden');
      }
    }, 500);
  }
  
  setTimeout(() => {
    console.warn('⏱️ Global timeout reached after 15 seconds');
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
      loadingScreen.classList.add('hidden');
    }
    
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'RESULTS_LOADED',
        locale: config.lang,
        currency: config.currency,
        resultsCount: 0,
        timeout: true,
        globalTimeout: true
      }));
    }
  }, 15000);
})();
</script>

</body>
</html>
    `;
  } catch (error) {
    console.error('❌ Error building HTML content:', error);
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        <div style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif;">
          <div style="text-align: center; padding: 20px;">
            <h2 style="color: #e53e3e; margin-bottom: 10px;">⚠️ Error Loading Search</h2>
            <p style="color: #718096;">Failed to initialize search. Please try again.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

const { width, height } = Dimensions.get('window');

interface LuxuryFlightTransitionProps {
  url: string;
  onClose?: () => void;
}

export default function LuxuryFlightTransition({ url, onClose }: LuxuryFlightTransitionProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useUser();
  
  const [showContent, setShowContent] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState<'preparing' | 'searching' | 'optimizing' | 'ready'>('preparing');
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 LuxuryFlightTransition Component Mounted');
    console.log('🔗 Loading URL:', url);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  }, [url]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const planeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const cloudAnim1 = useRef(new Animated.Value(-width)).current;
  const cloudAnim2 = useRef(new Animated.Value(-width)).current;
  const cloudAnim3 = useRef(new Animated.Value(-width)).current;
  const particleAnims = useRef(
    Array.from({ length: 12 }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    startCloudAnimations();
    startParticleAnimations();

    Animated.loop(
      Animated.sequence([
        Animated.timing(planeAnim, {
          toValue: 1,
          duration: 2500,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1),
          useNativeDriver: true,
        }),
        Animated.timing(planeAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();

    const phaseTimer = setTimeout(() => setLoadingPhase('searching'), 800);
    const phaseTimer2 = setTimeout(() => setLoadingPhase('optimizing'), 2000);
    
    return () => {
      clearTimeout(phaseTimer);
      clearTimeout(phaseTimer2);
    };
  }, []);

  const startCloudAnimations = () => {
    const animateCloud = (anim: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: width + 100,
            duration: 8000,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: -width,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateCloud(cloudAnim1, 0);
    animateCloud(cloudAnim2, 2000);
    animateCloud(cloudAnim3, 4000);
  };

  const startParticleAnimations = () => {
    particleAnims.forEach((particle, index) => {
      const delay = index * 200;
      const duration = 2000 + Math.random() * 1000;
      const endX = (Math.random() - 0.5) * 200;
      const endY = -100 - Math.random() * 100;

      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(particle.x, {
              toValue: endX,
              duration: duration,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(particle.y, {
              toValue: endY,
              duration: duration,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(particle.opacity, {
                toValue: 1,
                duration: duration * 0.3,
                useNativeDriver: true,
              }),
              Animated.timing(particle.opacity, {
                toValue: 0,
                duration: duration * 0.7,
                useNativeDriver: true,
              }),
            ]),
            Animated.sequence([
              Animated.timing(particle.scale, {
                toValue: 1,
                duration: duration * 0.5,
                useNativeDriver: true,
              }),
              Animated.timing(particle.scale, {
                toValue: 0,
                duration: duration * 0.5,
                useNativeDriver: true,
              }),
            ]),
          ]),
          Animated.parallel([
            Animated.timing(particle.x, { toValue: 0, duration: 0, useNativeDriver: true }),
            Animated.timing(particle.y, { toValue: 0, duration: 0, useNativeDriver: true }),
            Animated.timing(particle.opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
            Animated.timing(particle.scale, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ])
      ).start();
    });
  };

  const handleLoadProgress = ({ nativeEvent }: any) => {
    const newProgress = nativeEvent.progress;
    setProgress(newProgress);

    Animated.timing(progressAnim, {
      toValue: newProgress,
      duration: 300,
      useNativeDriver: false,
    }).start();

    if (newProgress > 0.3 && loadingPhase === 'preparing') {
      setLoadingPhase('searching');
    }
    if (newProgress > 0.6 && loadingPhase === 'searching') {
      setLoadingPhase('optimizing');
    }
    if (newProgress > 0.9 && loadingPhase === 'optimizing') {
      setLoadingPhase('ready');
    }
  };

  const handleLoadEnd = () => {
    console.log('📊 WebView load finished, waiting for results...');
    setLoadingPhase('optimizing');
    
    setTimeout(() => {
      console.log('⏰ Auto-transitioning after 8 seconds');
      if (!showContent) {
        console.log('✅ Showing content automatically');
        setLoadingPhase('ready');
        
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1.05,
            duration: 600,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setShowContent(true);
        });
      }
    }, 8000);
  };

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('📨 Message from WebView:', data);
      
      if (data.type === 'RESULTS_LOADED') {
        console.log('✅ Results ready signal received');
        setTimeout(() => {
          setLoadingPhase('ready');
          
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1.05,
              duration: 600,
              useNativeDriver: true,
            }),
          ]).start(() => {
            setShowContent(true);
          });
        }, 800);
      } else if (data.type === 'WIDGET_LOADED') {
        console.log('✅ Widget loaded');
        setLoadingPhase('searching');
      } else if (data.type === 'WIDGET_ERROR') {
        console.error('❌ Widget error:', data.message);
        setHasError(true);
        setErrorMessage(data.message || (user?.language === 'ar' 
          ? 'فشل تحميل أداة البحث'
          : 'Failed to load search widget'));
      } else if (data.type === 'ERROR') {
        console.error('❌ General error:', data.message);
        setHasError(true);
        setErrorMessage(data.message);
      }
    } catch (e) {
      console.warn('⚠️ Failed to parse message:', e);
    }
  }, [fadeAnim, scaleAnim, user?.language]);

  const handleWebViewError = useCallback((error: any) => {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ WebView Error:', error.nativeEvent);
    console.error('🔗 URL:', url);
    console.error('📱 Platform:', Platform.OS);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const errorDetails = error.nativeEvent;
    let friendlyMessage = user?.language === 'ar' 
      ? 'فشل تحميل نتائج البحث. يرجى المحاولة مرة أخرى.'
      : 'Failed to load search results. Please try again.';

    if (errorDetails.description && errorDetails.description.includes('net::ERR_')) {
      friendlyMessage = user?.language === 'ar'
        ? 'تحقق من اتصالك بالإنترنت'
        : 'Please check your internet connection';
    }
    
    setHasError(true);
    setErrorMessage(friendlyMessage);
    setShowContent(false);
    
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [url, user?.language]);

  const handleHttpError = useCallback((error: any) => {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ HTTP Error:', error.nativeEvent);
    console.error('🔗 URL:', url);
    console.error('📊 Status Code:', error.nativeEvent.statusCode);
    console.error('📱 Platform:', Platform.OS);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const statusCode = error.nativeEvent.statusCode;
    let friendlyMessage;

    if (statusCode === 404) {
      friendlyMessage = user?.language === 'ar'
        ? 'الصفحة غير موجودة'
        : 'Page not found';
    } else if (statusCode >= 500) {
      friendlyMessage = user?.language === 'ar'
        ? 'خطأ في الخادم. يرجى المحاولة لاحقاً'
        : 'Server error. Please try again later';
    } else {
      friendlyMessage = user?.language === 'ar'
        ? `خطأ ${statusCode}: تعذر تحميل النتائج`
        : `Error ${statusCode}: Unable to load results`;
    }
    
    setHasError(true);
    setErrorMessage(friendlyMessage);
    setShowContent(false);
    
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [url, user?.language]);

  const getPhaseConfig = () => {
    const isArabic = user?.language === 'ar';
    switch (loadingPhase) {
      case 'preparing':
        return {
          icon: MapPin,
          title: isArabic ? 'جاري التحضير' : 'Preparing',
          subtitle: isArabic ? 'نقوم بتجهيز رحلتك' : 'Getting your trip ready',
          color: '#3B82F6',
        };
      case 'searching':
        return {
          icon: Plane,
          title: isArabic ? 'البحث عن الرحلات' : 'Searching Flights',
          subtitle: isArabic ? 'نبحث في آلاف الخيارات' : 'Searching thousands of options',
          color: '#8B5CF6',
        };
      case 'optimizing':
        return {
          icon: Sparkles,
          title: isArabic ? 'تحسين النتائج' : 'Optimizing Results',
          subtitle: isArabic ? 'نختار أفضل العروض لك' : 'Finding the best deals for you',
          color: '#EC4899',
        };
      case 'ready':
        return {
          icon: Sparkles,
          title: isArabic ? 'جاهز!' : 'Ready!',
          subtitle: isArabic ? 'استمتع برحلتك' : 'Enjoy your flight',
          color: '#10B981',
        };
    }
  };

  const phaseConfig = getPhaseConfig();
  const PhaseIcon = phaseConfig.icon;

  const planeTranslateX = planeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, width + 100],
  });

  const planeTranslateY = planeAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -30, 0],
  });

  const planeRotate = planeAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-5deg', '0deg'],
  });

  const injectedJS = `
    (function() {
      'use strict';
      console.log('✨ GOAI Professional Styling v4.0');
      console.log('📱 Platform:', window.navigator.userAgent);
      console.log('🌐 URL:', window.location.href);
      
      const applyProfessionalStyle = () => {
        try {
          const style = document.createElement('style');
          style.innerHTML = \`
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: #F8F9FA !important;
              font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif !important;
              -webkit-font-smoothing: antialiased !important;
              -moz-osx-font-smoothing: grayscale !important;
              overflow-x: hidden !important;
            }
            
            #tpwl-search,
            .tpwl-search-header,
            .tpwl-logo-header,
            .tpwl-header,
            .tpwl-footer,
            header:not([role="banner"]),
            footer,
            .fade-out {
              display: none !important;
              height: 0 !important;
              overflow: hidden !important;
              visibility: hidden !important;
              opacity: 0 !important;
            }
            
            #tpwl-tickets,
            .tpwl-tickets,
            [class*="tickets"],
            [class*="results"] {
              padding: 8px !important;
              background: #F8F9FA !important;
              min-height: 100vh !important;
            }
            
            [class*="ticket"],
            [class*="card"],
            [class*="flight"] {
              border-radius: 16px !important;
              overflow: hidden !important;
              margin-bottom: 12px !important;
              background: #FFFFFF !important;
              box-shadow: 0 2px 8px rgba(0,0,0,0.06) !important;
              transition: all 0.2s ease !important;
            }
            
            [class*="ticket"]:active,
            [class*="card"]:active {
              transform: scale(0.98) !important;
              box-shadow: 0 4px 12px rgba(0,0,0,0.12) !important;
            }
            
            [class*="price"] {
              font-weight: 700 !important;
              color: #1a365d !important;
            }
            
            button, a[class*="button"] {
              border-radius: 12px !important;
              font-weight: 600 !important;
              transition: all 0.2s ease !important;
            }
          \`;
          document.head.appendChild(style);
          console.log('✅ Professional styling applied');
        } catch (e) {
          console.error('❌ Style error:', e);
        }
      };
      
      let resultsDetected = false;
      let monitorCount = 0;
      const maxMonitorAttempts = 100;
      
      const monitorResults = () => {
        monitorCount++;
        
        try {
          const resultsContainer = document.querySelector('#tpwl-tickets');
          
          if (monitorCount % 10 === 0) {
            console.log('🔍 Monitoring attempt', monitorCount, '- Container found:', !!resultsContainer);
            if (resultsContainer) {
              console.log('📊 Container stats:', {
                children: resultsContainer.children.length,
                textLength: resultsContainer.innerText?.length || 0,
                innerHTML: resultsContainer.innerHTML?.substring(0, 200)
              });
            }
          }
          
          if (resultsContainer) {
            const hasContent = resultsContainer.children.length > 0 || 
                              (resultsContainer.innerText && resultsContainer.innerText.trim().length > 50);
            
            if (hasContent && !resultsDetected) {
              resultsDetected = true;
              console.log('✅ Results detected and ready!');
              console.log('📊 Final stats:', {
                children: resultsContainer.children.length,
                textLength: resultsContainer.innerText.length
              });
              
              const searchElements = document.querySelectorAll('#tpwl-search, .tpwl-search-header, .tpwl-logo-header');
              searchElements.forEach(el => {
                if (el) {
                  el.style.display = 'none';
                  el.style.height = '0';
                  el.style.overflow = 'hidden';
                }
              });
              
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ 
                  type: 'RESULTS_LOADED',
                  count: resultsContainer.children.length
                }));
              }
              return;
            }
          }
          
          if (!resultsDetected && monitorCount < maxMonitorAttempts) {
            setTimeout(monitorResults, 300);
          } else if (monitorCount >= maxMonitorAttempts) {
            console.warn('⏱️ Monitoring stopped after', maxMonitorAttempts, 'attempts');
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ 
                type: 'RESULTS_LOADED',
                count: 0,
                timeout: true
              }));
            }
          }
        } catch (e) {
          console.error('❌ Monitor error:', e);
        }
      };
      
      applyProfessionalStyle();
      
      if (document.readyState === 'loading') {
        console.log('⏳ Document loading...');
        document.addEventListener('DOMContentLoaded', () => {
          console.log('✅ DOM loaded');
          setTimeout(monitorResults, 500);
        });
      } else {
        console.log('✅ Document already loaded');
        setTimeout(monitorResults, 500);
      }
      
      console.log('🚀 Professional integration initialized');
      true;
    })();
  `;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {showContent && <NavigationBar url={url} onClose={onClose} />}
    
    <Animated.View 
      style={[
        styles.webViewContainer,
        {
          opacity: showContent ? 1 : 0,
          transform: [{ scale: showContent ? 1 : 0.95 }],
          marginTop: showContent ? 80 : 0,
        }
      ]}
      pointerEvents={showContent ? 'auto' : 'none'}
    >
      <WebView
        ref={webViewRef}
        source={url.includes('travelpayouts') || url.startsWith('file://') 
          ? { html: buildHTMLContent(url), baseUrl: 'https://flights.goaiapp.com' } 
          : { uri: url }}
        style={styles.webView}
        onLoadStart={() => {
          console.log('⏳ WebView started loading:', url);
        }}
        onLoadProgress={handleLoadProgress}
        onLoadEnd={() => {
          console.log('📊 WebView content loaded');
          handleLoadEnd();
        }}
        onMessage={handleMessage}
        onError={handleWebViewError}
        onHttpError={handleHttpError}
        injectedJavaScriptBeforeContentLoaded={injectedJS}
        injectedJavaScript={injectedJS}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        thirdPartyCookiesEnabled={true}
        sharedCookiesEnabled={true}
        cacheEnabled={true}
        cacheMode="LOAD_DEFAULT"
        allowFileAccess={true}
        allowFileAccessFromFileURLs={true}
        allowUniversalAccessFromFileURLs={true}
        mixedContentMode="always"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1"
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures={true}
        incognito={false}
        originWhitelist={['*']}
        onContentProcessDidTerminate={() => {
          console.error('❌ WebView process terminated');
          if (webViewRef.current) {
            webViewRef.current.reload();
          }
        }}
        onRenderProcessGone={() => {
          console.error('❌ Render process gone');
          if (webViewRef.current) {
            webViewRef.current.reload();
          }
        }}
      />
    </Animated.View>

      {hasError && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 40 }]}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#ff444420', justifyContent: 'center', alignItems: 'center', marginBottom: 24 }}>
              <Text style={{ fontSize: 40 }}>⚠️</Text>
            </View>
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 12, textAlign: 'center' }}>
              {user?.language === 'ar' ? 'حدث خطأ' : 'Error Occurred'}
            </Text>
            <Text style={{ fontSize: 15, color: colors.text, opacity: 0.7, textAlign: 'center', marginBottom: 32 }}>
              {errorMessage}
            </Text>
            <TouchableOpacity
              style={{ 
                backgroundColor: colors.primary, 
                paddingHorizontal: 32, 
                paddingVertical: 14, 
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                setHasError(false);
                setErrorMessage('');
                setProgress(0);
                setLoadingPhase('preparing');
                if (webViewRef.current) {
                  webViewRef.current.reload();
                }
              }}
              activeOpacity={0.8}
            >
              <RefreshCw size={18} color="#FFFFFF" strokeWidth={2} />
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>
                {user?.language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginTop: 16, padding: 8 }}
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.push('/(tabs)');
                }
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '500', color: colors.primary }}>
                {user?.language === 'ar' ? 'العودة' : 'Go Back'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!showContent && !hasError && (
        <Animated.View 
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }
          ]}
        >
          <LinearGradient
            colors={['#0F172A', '#1E293B', '#334155']}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          <Animated.View 
            style={[
              styles.cloud,
              { transform: [{ translateX: cloudAnim1 }], top: height * 0.2 }
            ]}
          />
          <Animated.View 
            style={[
              styles.cloud,
              { transform: [{ translateX: cloudAnim2 }], top: height * 0.35 }
            ]}
          />
          <Animated.View 
            style={[
              styles.cloud,
              { transform: [{ translateX: cloudAnim3 }], top: height * 0.5 }
            ]}
          />

          {particleAnims.map((particle, index) => (
            <Animated.View
              key={index}
              style={[
                styles.particle,
                {
                  left: width / 2 + (index % 4 - 2) * 30,
                  top: height * 0.6,
                  opacity: particle.opacity,
                  transform: [
                    { translateX: particle.x },
                    { translateY: particle.y },
                    { scale: particle.scale },
                  ],
                },
              ]}
            />
          ))}

          <Animated.View
            style={[
              styles.flyingPlane,
              {
                transform: [
                  { translateX: planeTranslateX },
                  { translateY: planeTranslateY },
                  { rotate: planeRotate },
                ],
              },
            ]}
          >
            <Plane size={32} color="#FFFFFF" strokeWidth={1.5} />
          </Animated.View>

          <BlurView intensity={20} tint="dark" style={styles.contentContainer}>
            <Animated.View 
              style={[
                styles.iconContainer,
                { backgroundColor: phaseConfig.color + '20' }
              ]}
            >
              <PhaseIcon size={48} color={phaseConfig.color} strokeWidth={1.5} />
            </Animated.View>

            <Text style={styles.phaseTitle}>{phaseConfig.title}</Text>
            <Text style={styles.phaseSubtitle}>{phaseConfig.subtitle}</Text>

            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                      backgroundColor: phaseConfig.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {Math.round(progress * 100)}%
              </Text>
            </View>

            <View style={styles.featuresContainer}>
              <View style={styles.featurePill}>
                <Sparkles size={14} color="#FFFFFF" />
                <Text style={styles.featurePillText}>
                  {user?.language === 'ar' ? 'أفضل الأسعار' : 'Best Prices'}
                </Text>
              </View>
              <View style={styles.featurePill}>
                <Calendar size={14} color="#FFFFFF" />
                <Text style={styles.featurePillText}>
                  {user?.language === 'ar' ? 'مواعيد مرنة' : 'Flexible Dates'}
                </Text>
              </View>
              <View style={styles.featurePill}>
                <Users size={14} color="#FFFFFF" />
                <Text style={styles.featurePillText}>
                  {user?.language === 'ar' ? 'خدمة 24/7' : '24/7 Service'}
                </Text>
              </View>
            </View>
          </BlurView>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  cloud: {
    position: 'absolute',
    width: 120,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 30,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  flyingPlane: {
    position: 'absolute',
    top: height * 0.25,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  phaseTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  phaseSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 48,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  featuresContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featurePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
