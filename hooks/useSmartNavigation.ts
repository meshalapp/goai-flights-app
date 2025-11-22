import { useRouter, useSegments } from 'expo-router';
import { useCallback, useRef, useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

interface NavigationHistory {
  route: string;
  timestamp: number;
  params?: any;
}

interface SmartNavigationOptions {
  enableHaptics?: boolean;
  enableAnalytics?: boolean;
  fallbackRoute?: string;
}

/**
 * 🧠 Smart Navigation Hook - AI-Powered Navigation System
 * يوفر نظام تنقل ذكي مع ردود فعل لمسية وتتبع مسار المستخدم
 */
export const useSmartNavigation = (options: SmartNavigationOptions = {}) => {
  const router = useRouter();
  const segments = useSegments();
  const navigationHistory = useRef<NavigationHistory[]>([]);
  const webViewRef = useRef<any>(null);
  
  const {
    enableHaptics = true,
    enableAnalytics = true,
    fallbackRoute = '/(tabs)'
  } = options;

  // 📊 Analytics & Logging
  const logNavigation = useCallback((action: string, route: string, details?: any) => {
    if (enableAnalytics) {
      console.log(`🧭 Smart Navigation: ${action}`, {
        route,
        timestamp: new Date().toISOString(),
        segments: segments.join('/'),
        historyLength: navigationHistory.current.length,
        ...details
      });
    }
  }, [segments, enableAnalytics]);

  // 📱 Haptic Feedback
  const triggerHaptic = useCallback(async () => {
    if (enableHaptics && Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (error) {
        console.warn('Haptic feedback not available:', error);
      }
    }
  }, [enableHaptics]);

  // 📝 Track Navigation History
  const addToHistory = useCallback((route: string, params?: any) => {
    const historyEntry: NavigationHistory = {
      route,
      timestamp: Date.now(),
      params
    };
    
    navigationHistory.current.push(historyEntry);
    
    // Keep only last 10 entries for performance
    if (navigationHistory.current.length > 10) {
      navigationHistory.current = navigationHistory.current.slice(-10);
    }
    
    logNavigation('NAVIGATE_TO', route, { params });
  }, [logNavigation]);

  // 🎯 Smart Back Navigation Logic
  const smartGoBack = useCallback(async () => {
    await triggerHaptic();
    
    const currentRoute = segments.join('/');
    logNavigation('BACK_REQUESTED', currentRoute);

    // 1. Check if we're in a WebView with history
    if (webViewRef.current) {
      try {
        const canGoBack = await webViewRef.current.canGoBack?.();
        if (canGoBack) {
          webViewRef.current.goBack();
          logNavigation('WEBVIEW_BACK', currentRoute);
          return true;
        }
      } catch (error) {
        console.warn('WebView back navigation failed:', error);
      }
    }

    // 2. Check navigation history
    const history = navigationHistory.current;
    if (history.length > 1) {
      // Remove current route and go to previous
      history.pop();
      const previousRoute = history[history.length - 1];
      
      if (previousRoute) {
        router.push(previousRoute.route as any);
        logNavigation('HISTORY_BACK', previousRoute.route);
        return true;
      }
    }

    // 3. Smart fallback based on current route
    const smartFallback = getSmartFallback(currentRoute);
    if (smartFallback && smartFallback !== currentRoute) {
      router.push(smartFallback as any);
      logNavigation('SMART_FALLBACK', smartFallback);
      return true;
    }

    // 4. Default fallback
    router.push(fallbackRoute as any);
    logNavigation('DEFAULT_FALLBACK', fallbackRoute);
    return true;
  }, [segments, router, triggerHaptic, logNavigation, fallbackRoute]);

  // 🧠 Smart Fallback Logic
  const getSmartFallback = useCallback((currentRoute: string): string => {
    // Define smart navigation rules
    const navigationRules: Record<string, string> = {
      'flights-results': '/(tabs)',
      'trip-details': '/(tabs)/my-trips',
      'search-results': '/(tabs)',
      'privacy': '/(tabs)/profile',
      'terms': '/(tabs)/profile',
      'about': '/(tabs)/profile',
    };

    // Extract route name from segments
    const routeName = currentRoute.split('/').pop() || currentRoute;
    return navigationRules[routeName] || fallbackRoute;
  }, [fallbackRoute]);

  // 📱 Android Hardware Back Button Handler
  useEffect(() => {
    if (Platform.OS === 'android') {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        smartGoBack();
        return true; // Prevent default behavior
      });

      return () => backHandler.remove();
    }
  }, [smartGoBack]);

  // 🔄 Enhanced Navigation Functions
  const smartNavigate = useCallback((route: string, params?: any) => {
    addToHistory(route, params);
    router.push({ pathname: route, params } as any);
  }, [router, addToHistory]);

  const smartReplace = useCallback((route: string, params?: any) => {
    addToHistory(route, params);
    router.replace({ pathname: route, params } as any);
  }, [router, addToHistory]);

  // 🔗 WebView Integration
  const registerWebView = useCallback((webView: any) => {
    webViewRef.current = webView;
    logNavigation('WEBVIEW_REGISTERED', segments.join('/'));
  }, [logNavigation, segments]);

  const unregisterWebView = useCallback(() => {
    webViewRef.current = null;
    logNavigation('WEBVIEW_UNREGISTERED', segments.join('/'));
  }, [logNavigation, segments]);

  // 📊 Navigation Analytics
  const getNavigationStats = useCallback(() => {
    return {
      historyLength: navigationHistory.current.length,
      currentRoute: segments.join('/'),
      hasWebView: !!webViewRef.current,
      recentRoutes: navigationHistory.current.slice(-5).map(h => h.route)
    };
  }, [segments]);

  return {
    // Core navigation functions
    smartGoBack,
    smartNavigate,
    smartReplace,
    
    // WebView integration
    registerWebView,
    unregisterWebView,
    
    // Utilities
    getNavigationStats,
    currentRoute: segments.join('/'),
    navigationHistory: navigationHistory.current,
    
    // Direct router access for advanced use
    router
  };
};

export default useSmartNavigation;
