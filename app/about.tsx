import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function AboutScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const t = translations['ar']; // Force Arabic language only
  const isRTL = true;
  const router = useRouter();

  const handleClose = () => {
    router.replace('/(tabs)/profile');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:api@goaiapp.com');
  };

  const handleSocial = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          paddingTop: 60,
          paddingHorizontal: 20,
          paddingBottom: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.background,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '700', color: colors.text }}>
          حول
        </Text>

        <TouchableOpacity onPress={handleClose}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 16, lineHeight: 28, color: colors.secondaryText }}>
          تطبيق GOAI هو منصة ذكية لحجز الرحلات والفنادق بأفضل الأسعار، مع مساعد
          ذكي يعتمد على الذكاء الاصطناعي لتسهيل تجربة السفر.
        </Text>
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
