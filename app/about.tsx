import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plane, Mail, Twitter, Instagram, Music2 } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function AboutScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';

  const handleEmail = () => {
    Linking.openURL('mailto:api@goaiapp.com');
  };

  const handleSocial = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, isRTL && styles.contentRTL]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <View style={[styles.logo, { backgroundColor: colors.primary + '20' }]}>
            <Plane size={48} color={colors.primary} />
          </View>
          <Text style={[styles.appName, { color: colors.text }, isRTL && styles.textRTL]}>
            {t.companyName}
          </Text>
          <Text style={[styles.tagline, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
            {t.companyDescription}
          </Text>
          <Text style={[styles.version, { color: colors.tertiaryText }]}>
            {t.version} 1.0.0
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          {isRTL ? 'حول GOAI' : 'About GOAI'}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'GOAI Mobile هو رفيقك الذكي في السفر، مما يجعل حجز الرحلات بسيطًا وسريعًا وممتعًا. نستخدم البحث المدعوم بالذكاء الاصطناعي لمساعدتك في العثور على الرحلات المثالية لرحلتك.'
            : 'GOAI Mobile is your intelligent travel companion, making flight booking simple, fast, and delightful. We use AI-powered search to help you find the perfect flights for your journey.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          {isRTL ? 'مهمتنا' : 'Our Mission'}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'إحداث ثورة في طريقة بحث الناس عن الرحلات وحجزها من خلال الجمع بين تكنولوجيا الذكاء الاصطناعي المتطورة وواجهة جميلة وبديهية تحترم وقتك وخصوصيتك.'
            : 'To revolutionize the way people search and book flights by combining cutting-edge AI technology with a beautiful, intuitive interface that respects your time and privacy.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          {isRTL ? 'الميزات' : 'Features'}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? '• بحث عن الرحلات مدعوم بالذكاء الاصطناعي\n• توصيات ذكية للمطارات\n• تأكيد فوري للحجز\n• سجل الرحلات وإدارتها\n• دعم متعدد اللغات\n• دعم الوضع الداكن'
            : '• AI-powered flight search\n• Smart airport recommendations\n• Instant booking confirmation\n• Trip history and management\n• Multi-language support\n• Dark mode support'}
        </Text>

        <View style={[styles.contactSection, { backgroundColor: colors.card }, shadows.sm]}>
          <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
            {t.contactUs}
          </Text>
          
          <TouchableOpacity 
            style={[styles.contactItem, isRTL && styles.contactItemRTL]} 
            onPress={handleEmail}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Email us"
          >
            <Mail size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.contactLabel, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
                {t.email}
              </Text>
              <Text style={[styles.contactValue, { color: colors.text }, isRTL && styles.textRTL]}>
                api@goaiapp.com
              </Text>
            </View>
          </TouchableOpacity>

          <Text style={[styles.socialTitle, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
            {t.followUs}
          </Text>
          <View style={[styles.socialButtons, isRTL && styles.socialButtonsRTL]}>
            <TouchableOpacity 
              style={[styles.socialButton, { backgroundColor: colors.secondaryBackground }, shadows.sm]}
              onPress={() => handleSocial('https://x.com/GOAIAPP')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Follow us on X (Twitter)"
            >
              <Twitter size={24} color={colors.text} />
              <Text style={[styles.socialLabel, { color: colors.text }]}>X</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.socialButton, { backgroundColor: colors.secondaryBackground }, shadows.sm]}
              onPress={() => handleSocial('https://instagram.com/goai.app')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Follow us on Instagram"
            >
              <Instagram size={24} color={colors.text} />
              <Text style={[styles.socialLabel, { color: colors.text }]}>Instagram</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.socialButton, { backgroundColor: colors.secondaryBackground }, shadows.sm]}
              onPress={() => handleSocial('https://www.tiktok.com/@goaiapp')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Follow us on TikTok"
            >
              <Music2 size={24} color={colors.text} />
              <Text style={[styles.socialLabel, { color: colors.text }]}>TikTok</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.copyright, { color: colors.tertiaryText }]}>
          © 2025 GOAI. {isRTL ? 'جميع الحقوق محفوظة' : 'All rights reserved'}.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl * 2,
  },
  contentRTL: {},
  logoContainer: {
    alignItems: 'center',
    marginVertical: spacing.xxl,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  appName: {
    ...typography.title1,
    fontWeight: '700' as const,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.body,
    textAlign: 'center' as const,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  version: {
    ...typography.footnote,
  },
  sectionTitle: {
    ...typography.title3,
    fontWeight: '700' as const,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  paragraph: {
    ...typography.body,
    lineHeight: 24,
    marginBottom: spacing.md,
  },
  textRTL: {
    textAlign: 'right' as const,
  },
  contactSection: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  contactItemRTL: {
    flexDirection: 'row-reverse',
  },
  contactLabel: {
    ...typography.footnote,
    marginBottom: 2,
  },
  contactValue: {
    ...typography.body,
    fontWeight: '600' as const,
  },
  socialTitle: {
    ...typography.subheadline,
    fontWeight: '600' as const,
    marginBottom: spacing.md,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap' as const,
  },
  socialButtonsRTL: {
    flexDirection: 'row-reverse',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: 44,
  },
  socialLabel: {
    ...typography.subheadline,
    fontWeight: '600' as const,
  },
  copyright: {
    ...typography.footnote,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
