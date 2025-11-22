import React from 'react';
import { Text, StyleSheet, ScrollView, View, Linking, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Twitter, Instagram } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function PrivacyScreen() {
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
        <Text style={[styles.heading, { color: colors.text }, isRTL && styles.textRTL]}>
          {t.privacyPolicyFull}
        </Text>
        <Text style={[styles.updated, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {t.lastUpdated}: January 2025
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          1. {t.dataCollection}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL 
            ? 'نجمع المعلومات التي تقدمها لنا مباشرة، بما في ذلك اسمك وعنوان بريدك الإلكتروني ورقم هاتفك (اختياري) وبلدك وتفضيلات السفر الخاصة بك عند إنشاء حساب أو حجز رحلات عبر تطبيقنا.'
            : 'We collect information you provide directly to us, including your name, email address, phone number (optional), country, and travel preferences when you create an account or book flights through our app.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          2. {t.locationData}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'يطلب تطبيق GOAI الإذن لاستخدام خدمات الموقع الخاصة بك لاقتراح المطارات القريبة وتحسين تجربة البحث الخاصة بك. هذا الإذن اختياري تمامًا ويمكنك رفضه دون التأثير على الوظائف الأساسية للتطبيق. نحن لا نتتبع موقعك في الخلفية ولا نشارك بيانات موقعك مع أطراف ثالثة. يتم استخدام معلومات الموقع فقط لتحسين تجربتك داخل ��لتطبيق.'
            : 'GOAI app requests permission to use your location services to suggest nearby airports and enhance your search experience. This permission is entirely optional, and you can decline without affecting the core functionality of the app. We do not track your location in the background or share your location data with third parties. Location information is only used to improve your in-app experience.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          3. {t.photoData}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'يمكنك اختياريًا تحميل صورة ملف شخصي إلى حسابك. يتم تخزين هذه الصورة بشكل آمن على جهازك محليًا ولا يتم تحميلها إلى خوادمنا ما لم تقم بمزامنة حسابك صراحةً. يمكنك حذف صورة ملفك الشخصي أو تحديثها في أي وقت من إعدادات ملفك الشخصي.'
            : 'You can optionally upload a profile photo to your account. This photo is stored securely on your device locally and is not uploaded to our servers unless you explicitly sync your account. You can delete or update your profile photo at any time from your profile settings.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          4. {t.dataUsage}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'نستخدم المعلومات التي نجمعها لتوفير خدماتنا وصيانتها وتحسينها، ومعالجة حجوزاتك، والتواصل معك بشأن رحلاتك. نحن لا نبيع بياناتك الشخصية لأطراف ثالثة.'
            : 'We use the information we collect to provide, maintain, and improve our services, process your bookings, and communicate with you about your trips. We do not sell your personal data to third parties.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          5. {t.dataSecurity}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'نقوم بتنفيذ تدابير أمنية مناسبة لحماية معلوماتك الشخصية. ومع ذلك، لا توجد طريقة نقل عبر الإنترنت آمنة بنسبة 100٪. نقوم بتشفير البيانات الحساسة ونستخدم التخزين الآمن لحماية معلوماتك.'
            : 'We implement appropriate security measures to protect your personal information. However, no method of transmission over the internet is 100% secure. We encrypt sensitive data and use secure storage to protect your information.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          6. {t.yourRights}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'لديك الحق في الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها في أي وقت من خلال إعدادات حسابك أو عن طريق الاتصال بنا مباشرة. يمكنك أيضًا إلغاء الاشتراك في الاتصالات التسويقية في أي وقت.'
            : 'You have the right to access, update, or delete your personal information at any time through your account settings or by contacting us directly. You can also opt out of marketing communications at any time.'}
        </Text>

        <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          7. {t.deleteAccount}
        </Text>
        <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
          {isRTL
            ? 'يمكنك حذف حسابك في أي وقت من شاشة الملف الشخصي. سيؤدي هذا إلى إزالة جميع بياناتك الشخصية من نظامنا بشكل دائم، بما في ذلك ملفك الشخصي وحجوزاتك وتفضيلاتك. هذا الإجراء لا يمكن التراجع عنه.'
            : 'You can delete your account at any time from the Profile screen. This will permanently remove all your personal data from our system, including your profile, bookings, and preferences. This action cannot be undone.'}
        </Text>

        <View style={[styles.contactSection, { backgroundColor: colors.card, borderColor: colors.separator }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
            {t.contactUs}
          </Text>
          <Text style={[styles.paragraph, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
            {isRTL
              ? 'إذا كان لديك أي أسئلة حول سياسة الخصوصية هذه أو تريد ممارسة حقوقك، يرجى الاتصال بنا:'
              : 'If you have any questions about this Privacy Policy or want to exercise your rights, please contact us:'}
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

          <View style={styles.socialContainer}>
            <Text style={[styles.socialLabel, { color: colors.secondaryText }, isRTL && styles.textRTL]}>
              {t.followUs}:
            </Text>
            <View style={[styles.socialButtons, isRTL && styles.socialButtonsRTL]}>
              <TouchableOpacity 
                style={[styles.socialButton, { backgroundColor: colors.secondaryBackground }]}
                onPress={() => handleSocial('https://x.com/GOAIAPP')}
                activeOpacity={0.7}
              >
                <Twitter size={20} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.socialButton, { backgroundColor: colors.secondaryBackground }]}
                onPress={() => handleSocial('https://instagram.com/goai.app')}
                activeOpacity={0.7}
              >
                <Instagram size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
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
  socialContainer: {
    marginTop: spacing.lg,
  },
  socialLabel: {
    ...typography.subheadline,
    marginBottom: spacing.sm,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  socialButtonsRTL: {
    flexDirection: 'row-reverse',
  },
  socialButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
