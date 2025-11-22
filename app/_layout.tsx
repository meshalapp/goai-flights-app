import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { I18nManager, TouchableOpacity } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { ThemeProvider, useTheme } from "@/providers/ThemeProvider";
import { UserProvider } from "@/providers/UserProvider";
import { BookingProvider } from "@/providers/BookingProvider";
import { StatusBar } from "expo-status-bar";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ToastProvider } from "@/components/ToastProvider";
import useSmartNavigation from "@/hooks/useSmartNavigation";
import "@/src/i18n"; // Initialize i18n

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function SmartBackButton() {
  const { colors } = useTheme();
  const { smartGoBack } = useSmartNavigation({
    enableHaptics: true,
    enableAnalytics: true,
    fallbackRoute: '/(tabs)'
  });

  return (
    <TouchableOpacity
      onPress={smartGoBack}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
      }}
      accessibilityLabel="رجوع للصفحة السابقة"
      accessibilityRole="button"
    >
      <ChevronLeft 
        size={22} 
        color={colors.primary}
      />
    </TouchableOpacity>
  );
}

function RootLayoutNav() {
  const { colors } = useTheme();
  
  return (
    <>
      <StatusBar style="dark" />
      <Stack 
        screenOptions={{ 
          headerBackTitle: "رجوع",
          headerLeft: SmartBackButton,
          animation: 'slide_from_left',
          gestureEnabled: true,
          gestureDirection: 'horizontal',
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        <Stack.Screen
          name="search-results"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />

        <Stack.Screen
          name="flights-results"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />

        <Stack.Screen
          name="privacy"
          options={{
            title: "سياسة الخصوصية",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="terms"
          options={{
            title: "الشروط والأحكام",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            title: "حول التطبيق",
            presentation: "modal",
          }}
        />

        <Stack.Screen
          name="smart-navigation-demo"
          options={{
            title: "النظام الذكي للتنقل",
            presentation: "card",
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Force RTL for Arabic
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
    
    SplashScreen.hideAsync();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <UserProvider>
            <BookingProvider>
              <ToastProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <RootLayoutNav />
                </GestureHandlerRootView>
              </ToastProvider>
            </BookingProvider>
          </UserProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
