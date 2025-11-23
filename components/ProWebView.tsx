import React, { useRef, useCallback, useMemo, useEffect } from 'react';
import { View, StyleSheet, Platform, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '@/providers/ThemeProvider';
import { WebViewBridge } from '@/services/WebViewBridge';
import type { WebViewBridgeConfig } from '@/types/booking';

interface ProWebViewProps {
  url: string;
  onClose?: () => void;
  bridgeConfig?: Partial<WebViewBridgeConfig>;
}

export default function ProWebView({ url, bridgeConfig }: ProWebViewProps) {
  const { colors } = useTheme();
  const webViewRef = useRef<WebView>(null);

  const defaultBridgeConfig: WebViewBridgeConfig = useMemo(() => ({
    onWidgetLoaded: (data) => {
      console.log('✅ [ProWebView] Widget loaded:', data);
    },
    onFormFilled: (data) => {
      console.log('📝 [ProWebView] Form filled:', data);
    },
    onSearchStarted: (data) => {
      console.log('🔍 [ProWebView] Search started:', data);
    },
    onResultsReady: (data) => {
      console.log('✅ [ProWebView] Results ready:', data);
    },
    onResultsError: (data) => {
      console.error('❌ [ProWebView] Results error:', data);
    },
    onLoadingProgress: (data) => {
      if (data) {
        console.log('⏳ [ProWebView] Loading progress:', data.progress, data.phase);
      }
    },
    onBookingSelected: (data) => {
      console.log('🎫 [ProWebView] Booking selected:', data);
    },
    onBookingCompleted: (data) => {
      console.log('✅ [ProWebView] Booking completed:', data);
    },
    onAnalyticsEvent: (data) => {
      if (data) {
        console.log('📊 [ProWebView] Analytics:', data.eventName, data.eventProperties);
      }
    },
    onNavigation: (data) => {
      if (data) {
        console.log('🧭 [ProWebView] Navigation:', data.url);
      }
    },
    onError: (data) => {
      if (data) {
        console.error('❌ [ProWebView] Error:', data.error, data.errorType);
      }
    },
    onPerformanceMetric: (data) => {
      if (data) {
        console.log('📈 [ProWebView] Performance:', data.metricName, data.value, data.unit);
      }
    },
    onStateSync: (data) => {
      if (data) {
        console.log('🔄 [ProWebView] State sync:', data.state);
      }
    },
    ...bridgeConfig,
  }), [bridgeConfig]);

  const bridge = useMemo(() => {
    return new WebViewBridge(defaultBridgeConfig);
  }, [defaultBridgeConfig]);

  useEffect(() => {
    bridge.setWebViewRef(webViewRef as any);
    
    return () => {
      bridge.destroy();
    };
  }, [bridge]);

  const handleMessage = useCallback((event: any) => {
    bridge.handleMessage(event);
  }, [bridge]);

  const handleLoadEnd = useCallback(() => {
    bridge.setReady(true);
    console.log('✅ [ProWebView] WebView loaded and ready');
  }, [bridge]);

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webContainer}>
        <iframe
          src={url}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
          }}
          title="Travelpayouts Booking"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webView}
        injectedJavaScript={`
          (function() {
            try {
              if (document && document.documentElement) {
                document.documentElement.lang = 'ar';
                document.documentElement.dir = 'rtl';
              }
              if (document && document.body) {
                document.body.dir = 'rtl';
              }
            } catch (e) {}
            true;
          })();
        `}
        startInLoadingState
        onLoadEnd={handleLoadEnd}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        renderLoading={() => <View />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  webContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
