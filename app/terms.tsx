import React from 'react';
import { Text, StyleSheet, ScrollView, View, Linking, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function TermsScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';

  const handleEmail = () => {
    Linking.openURL('mailto:api@goaiapp.com');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, isRTL && styles.contentRTL]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.heading, { color: colors.text }, isRTL && styles.textRTL]}>
          {t.termsOfServiceFull}
        </Text>
        <Text style={[styles.updated, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {t.lastUpdated}: January 2025
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          1. {t.acceptanceOfTerms}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'من خلال الوصول إلى تطبيق GOAI Mobile واستخدامه، فإنك تقبل وتوافق على الالتزام بشروط وأحكام هذه الاتفاقية. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام التطبيق.'
            : 'By accessing and using GOAI Mobile, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use the app.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          2. {t.useLicense}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'يُمنح الإذن باستخدام GOAI Mobile مؤقتًا للأغراض الشخصية غير التجارية فقط. هذه رخصة محدودة، وليست نقل ملكية. لا يجوز لك نسخ التطبيق أو تعديله أو توزيعه دون إذن كتابي صريح منا.'
            : 'Permission is granted to temporarily use GOAI Mobile for personal, non-commercial purposes only. This is a limited license, not a transfer of ownership. You may not copy, modify, or distribute the app without our express written permission.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          3. {t.bookingAndPayments}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'جميع الحجوزات التي تتم من خلال GOAI Mobile تخضع للتوافر والتأكيد. الأسعار عرضة للتغيير دون إشعار مسبق. أنت مسؤول عن تقديم معلومات دقيقة للحجز والدفع. نحن نعمل كمنصة تربطك بمقدمي خدمات السفر ولسنا مسؤولين عن جودة الخدمات المقدمة.'
            : 'All bookings made through GOAI Mobile are subject to availability and confirmation. Prices are subject to change without notice. You are responsible for providing accurate booking and payment information. We act as a platform connecting you with travel service providers and are not responsible for the quality of services provided.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          4. {t.cancellationsAndRefunds}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'تختلف سياسات الإلغاء والاسترداد حسب شركة الطيران ونوع الحجز. يرجى مراجعة الشروط المحددة لحجزك قبل التأكيد. قد تنطبق رسوم الإلغاء. بمجرد تأكيد الحجز، يجب عليك الاتصال بمزود الخدمة مباشرة لإجراء أي تغييرات أو إلغاءات.'
            : 'Cancellation and refund policies vary by airline and booking type. Please review the specific terms of your booking before confirming. Cancellation fees may apply. Once a booking is confirmed, you must contact the service provider directly for any changes or cancellations.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          5. {t.limitationOfLiability}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'لن يكون GOAI Mobile مسؤولاً عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو عقابية ناتجة عن استخدامك للخدمة. لا نضمن دقة أو اكتمال أو موثوقية أي معلومات متوفرة من خلال التطبيق.'
            : 'GOAI Mobile shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service. We do not guarantee the accuracy, completeness, or reliability of any information available through the app.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          6. {t.yourRights}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'يحق لك الوصول إلى معلوماتك الشخصية وتحديثها وحذفها في أي وقت. يمكنك إلغاء تنشيط حسابك من خلال شاشة الملف الشخصي. سيؤدي حذف حسابك إلى إزالة جميع بياناتك الشخصية بشكل دائم.'
            : 'You have the right to access, update, and delete your personal information at any time. You can deactivate your account through the Profile screen. Deleting your account will permanently remove all your personal data.'}
        </Text>

        <View style={[styles.contactSection, { backgroundColor: colors.card, borderColor: colors.separator }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
            {t.contactUs}
          </Text>
          <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
            {isRTL
              ? 'للأسئلة حول شروط الخدمة هذه:'
              : 'For questions about these Terms of Service:'}
          </Text>
          
          <TouchableOpacity 
            style={[styles.contactItem, isRTL && styles.contactItemRTL]} 
            onPress={handleEmail}
            activeOpacity={0.7}
          >
            <Mail size={20} color={colors.primary} />
            <Text style={[styles.contactText, { color: colors.primary }]}>
              api@goaiapp.com
            </Text>
          </TouchableOpacity>
        </View>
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
  heading: {
    ...typography.largeTitle,
    fontWeight: '700' as const,
    marginBottom: spacing.xs,
  },
  updated: {
    ...typography.subheadline,
    marginBottom: spacing.xxl,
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
    borderWidth: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  contactItemRTL: {
    flexDirection: 'row-reverse',
  },
  contactText: {
    ...typography.body,
    fontWeight: '600' as const,
  },
});
