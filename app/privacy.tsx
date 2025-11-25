import React from 'react';
import { Text, View, TouchableOpacity, ScrollView, Linking, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function PrivacyScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const t = translations['ar']; // Force Arabic language only
  const isRTL = true;
  const router = useRouter();

  const handleClose = () => {
    router.replace('/(tabs)/profile');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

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
          سياسة الخصوصية
        </Text>

        <TouchableOpacity onPress={handleClose} style={{ alignSelf: 'flex-end' }}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ paddingHorizontal: 20 }}
        contentContainerStyle={{ paddingBottom: spacing.xxxl * 2 }}
      >
        <Text style={{ fontSize: 16, lineHeight: 28, color: colors.text }}>
          سياسة الخصوصية
          {t.lastUpdated}: January 2025
          1. {t.dataCollection}
          نجمع المعلومات التي تقدمها لنا مباشرة، بما في ذلك اسمك وعنوان بريدك الإلكتروني ورقم هاتفك (اختياري) وبلدك وتفضيلات السفر الخاصة بك عند إنشاء حساب أو حجز رحلات عبر تطبيقنا.
          2. {t.locationData}
          يطلب تطبيق GOAI الإذن لاستخدام خدمات الموقع الخاصة بك لاقتراح المطارات القريبة وتحسين تجربة البحث الخاصة بك. هذا الإذن اختياري تمامًا ويمكنك رفضه دون التأثير على الوظائف الأساسية للتطبيق. نحن لا نتتبع موقعك في الخلفية ولا نشارك بيانات موقعك مع أطراف ثالثة. يتم استخدام معلومات الموقع فقط لتحسين تجربتك داخل التطبيق.
          3. {t.photoData}
          يمكنك اختياريًا تحميل صورة ملف شخصي إلى حسابك. يتم تخزين هذه الصورة بشكل آمن على جهازك محليًا ولا يتم تحميلها إلى خوادمنا ما لم تقم بمزامنة حسابك صراحةً. يمكنك حذف صورة ملفك الشخصي أو تحديثها في أي وقت من إعدادات ملفك الشخصي.
          4. {t.dataUsage}
          نستخدم المعلومات التي نجمعها لتوفير خدماتنا وصيانتها وتحسينها، ومعالجة حجوزاتك، والتواصل معك بشأن رحلاتك. نحن لا نبيع بياناتك الشخصية لأطراف ثالثة.
          5. {t.dataSecurity}
          نقوم بتنفيذ تدابير أمنية مناسبة لحماية معلوماتك الشخصية. ومع ذلك، لا توجد طريقة نقل عبر الإنترنت آمنة بنسبة 100٪. نقوم بتشفير البيانات الحساسة ونستخدم التخزين الآمن لحماية معلوماتك.
          6. {t.yourRights}
          لديك الحق في الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها في أي وقت من خلال إعدادات حسابك أو عن طريق الاتصال بنا مباشرة. يمكنك أيضًا إلغاء الاشتراك في الاتصالات التسويقية في أي وقت.
          7. {t.deleteAccount}
          يمكنك حذف حسابك في أي وقت من شاشة الملف الشخصي. سيؤدي هذا إلى إزالة جميع بياناتك الشخصية من نظامنا بشكل دائم، بما في ذلك ملفك الشخصي وحجوزاتك وتفضيلاتك. هذا الإجراء لا يمكن التراجع عنه.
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
