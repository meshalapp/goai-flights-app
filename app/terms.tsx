import React from 'react';
import { Text, StyleSheet, ScrollView, View, Linking, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function TermsScreen() {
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
          شروط الخدمة
        </Text>

        <TouchableOpacity onPress={handleClose}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 16, lineHeight: 28, color: colors.text }}>
          شروط الخدمة
          1. القبول بالشروط
          من خلال الوصول إلى تطبيق GOAI Mobile واستخدامه، فإنك تقبل وتوافق على الالتزام بشروط وأحكام هذه الاتفاقية. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام التطبيق.
          2. رخصة الاستخدام
          يُمنح الإذن باستخدام GOAI Mobile مؤقتًا للأغراض الشخصية غير التجارية فقط. هذه رخصة محدودة، وليست نقل ملكية. لا يجوز لك نسخ التطبيق أو تعديله أو توزيعه دون إذن كتابي صريح منا.
          3. الحجوزات والمدفوعات
          جميع الحجوزات التي تتم من خلال GOAI Mobile تخضع للتوافر والتأكيد. الأسعار عرضة للتغيير دون إشعار مسبق. أنت مسؤول عن تقديم معلومات دقيقة للحجز والدفع. نحن نعمل كمنصة تربطك بمقدمي خدمات السفر ولسنا مسؤولين عن جودة الخدمات المقدمة.
          4. الإلغاءات والاستردادات
          تختلف سياسات الإلغاء والاسترداد حسب شركة الطيران ونوع الحجز. يرجى مراجعة الشروط المحددة لحجزك قبل التأكيد. قد تنطبق رسوم الإلغاء. بمجرد تأكيد الحجز، يجب عليك الاتصال بمزود الخدمة مباشرة لإجراء أي تغييرات أو إلغاءات.
          5. حدود المسؤولية
          لن يكون GOAI Mobile مسؤولاً عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو عقابية ناتجة عن استخدامك للخدمة. لا نضمن دقة أو اكتمال أو موثوقية أي معلومات متوفرة من خلال التطبيق.
          6. حقوقك
          يحق لك الوصول إلى معلوماتك الشخصية وتحديثها وحذفها في أي وقت. يمكنك إلغاء تنشيط حسابك من خلال شاشة الملف الشخصي. سيؤدي حذف حسابك إلى إزالة جميع بياناتك الشخصية بشكل دائم.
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
