import React, { useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import AppleNavigationBar from '@/components/AppleNavigationBar';
import useSmartNavigation from '@/hooks/useSmartNavigation';
import { useTheme } from '@/providers/ThemeProvider';
import { Home } from 'lucide-react-native';

export default function SearchResultsScreen() {
  const { finalUrl } = useLocalSearchParams<{ finalUrl: string }>();
  const router = useRouter();
  const webViewRef = useRef<any>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const { colors } = useTheme();
  const { smartGoBack } = useSmartNavigation({
    enableHaptics: true,
    enableAnalytics: true,
    fallbackRoute: '/(tabs)'
  });

  console.log('🔗 Loading WebView with URL:', finalUrl);

  const handleBackPress = async () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    } else {
      smartGoBack();
    }
  };

  const handleHomePress = () => {
    router.replace('/(tabs)');
  };

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen 
        options={{ 
          headerShown: false,
          animation: 'fade',
          presentation: 'fullScreenModal',
        }} 
      />
      <AppleNavigationBar
        title="نتائج البحث"
        subtitle="GOAI Flights"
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
      <View style={{ height: 90 }} />
      <WebView
        ref={webViewRef}
        source={{ uri: finalUrl || 'https://flights.goaiapp.com/?lang=ar&locale=ar&language=ar&currency=SAR' }}
        style={styles.webview}
        originWhitelist={['*']}
        mixedContentMode="always"
        allowsInlineMediaPlayback
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        scalesPageToFit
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
        onNavigationStateChange={handleNavigationStateChange}
        contentInsetAdjustmentBehavior="never"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});
