import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
  Modal,
  Animated,

} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Globe,
  ChevronRight,
  Shield,
  FileText,
  Info,
  Trash2,
  Edit3,
  X,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader';
import CurrencyPicker from '@/components/CurrencyPicker';



export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, updateUser, deleteAccount } = useUser();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [showEditModal, setShowEditModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    country: user?.country || '',
  });
  
  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';
  const isGuest = !user?.name || user?.name === '' || user?.name === 'Guest User';





  const handleDeleteAccount = () => {
    Alert.alert(
      t.deleteAccountTitle,
      t.deleteAccountMessage,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: async () => {
            if (Platform.OS !== 'web') {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            await deleteAccount();
          },
        },
      ]
    );
  };

  const openEditModal = () => {
    setEditForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      country: user?.country || '',
    });
    setShowEditModal(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const closeEditModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowEditModal(false);
    });
  };

  const handleSaveProfile = async () => {
    if (!editForm.name.trim() || !editForm.email.trim()) {
      Alert.alert(
        isRTL ? 'خطأ' : 'Error',
        isRTL ? 'يرجى ملء الاسم والبريد الإلكتروني' : 'Please fill in name and email',
        [{ text: t.close }]
      );
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    await updateUser({
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
      country: editForm.country.trim(),
    });

    closeEditModal();
  };

  const renderSettingItem = (
    IconComponent: React.ComponentType<{ size: number; color: string }>,
    title: string,
    value?: string,
    onPress?: () => void,
    showArrow = true
  ) => (
    <TouchableOpacity
      style={[styles.settingItem, { borderBottomColor: colors.separator }, isRTL && styles.settingItemRTL]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={[styles.settingLeft, isRTL && styles.settingLeftRTL]}>
        <IconComponent size={20} color={colors.primary} />
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
      </View>
      <View style={[styles.settingRight, isRTL && styles.settingRightRTL]}>
        {value && (
          <Text style={[styles.settingValue, { color: colors.secondaryText }]}>
            {value}
          </Text>
        )}
        {showArrow && <ChevronRight size={20} color={colors.tertiaryText} style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.separator, paddingTop: insets.top }]}>
        <Text style={[styles.title, { color: colors.text, textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' }]}>{t.profile}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.profileCard, { backgroundColor: colors.card }, shadows.sm]}>
          <ProfilePhotoUploader size={80} editable={true} />
          
          <Text style={[styles.userName, { color: colors.text }]}>
            {isGuest ? t.guestUser : user?.name}
          </Text>
          <Text style={[styles.userEmail, { color: colors.secondaryText }]}>
            {user?.email || 'guest@goaiapp.com'}
          </Text>

          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.primary }, shadows.sm]}
            onPress={openEditModal}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={isGuest ? t.createAccount : t.editProfile}
          >
            <Edit3 size={18} color="#FFFFFF" />
            <Text style={styles.editButtonText}>
              {isGuest ? t.createAccount : t.editProfile}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionHeader, { color: colors.secondaryText }]}>
            {t.preferences}
          </Text>
          <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
            <View style={[styles.settingLeft, isRTL && styles.settingLeftRTL]}>
              <Globe size={20} color={colors.primary} />
              <Text style={[styles.settingTitle, { color: colors.text }]}>{t.currency}</Text>
            </View>
            <CurrencyPicker />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionHeader, { color: colors.secondaryText }]}>
            {t.legal}
          </Text>
          {renderSettingItem(
            Shield,
            t.privacyPolicy,
            undefined,
            () => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              router.push('/privacy');
            }
          )}
          {renderSettingItem(
            FileText,
            t.termsOfService,
            undefined,
            () => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              router.push('/terms');
            }
          )}
          {renderSettingItem(
            Info,
            t.about,
            undefined,
            () => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              router.push('/about');
            }
          )}
        </View>

        {!isGuest && (
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionHeader, { color: colors.secondaryText }]}>
              {t.account}
            </Text>
            <TouchableOpacity
              style={[styles.settingItem, { borderBottomWidth: 0 }]}
              onPress={handleDeleteAccount}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t.deleteAccount}
            >
              <View style={[styles.settingLeft, isRTL && styles.settingLeftRTL]}>
                <Trash2 size={20} color={colors.danger} />
                <Text style={[styles.settingTitle, { color: colors.danger }]}>
                  {t.deleteAccount}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        <Text style={[styles.version, { color: colors.tertiaryText }]}>
          {t.version} 1.0.0
        </Text>
      </ScrollView>

      <Modal
        visible={showEditModal}
        transparent
        animationType="none"
        onRequestClose={closeEditModal}
      >
        <Animated.View
          style={[
            styles.modalOverlay,
            { backgroundColor: 'rgba(0,0,0,0.5)', opacity: fadeAnim }
          ]}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.separator }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {isGuest ? t.createAccount : t.editProfile}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeEditModal}
                activeOpacity={0.7}
              >
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <ProfilePhotoUploader size={100} editable={true} />

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  {t.fullName} *
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.secondaryBackground, color: colors.text }]}
                  value={editForm.name}
                  onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                  placeholder={t.enterName}
                  placeholderTextColor={colors.placeholder}
                  autoCapitalize="words"
                  textAlign={isRTL ? 'right' : 'left'}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  {t.email} *
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.secondaryBackground, color: colors.text }]}
                  value={editForm.email}
                  onChangeText={(text) => setEditForm({ ...editForm, email: text })}
                  placeholder={t.enterEmail}
                  placeholderTextColor={colors.placeholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  textAlign={isRTL ? 'right' : 'left'}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  {t.phone} {`(${t.optional})`}
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.secondaryBackground, color: colors.text }]}
                  value={editForm.phone}
                  onChangeText={(text) => setEditForm({ ...editForm, phone: text })}
                  placeholder={t.enterPhone}
                  placeholderTextColor={colors.placeholder}
                  keyboardType="phone-pad"
                  textAlign={isRTL ? 'right' : 'left'}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  {t.country} {`(${t.optional})`}
                </Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.secondaryBackground, color: colors.text }]}
                  value={editForm.country}
                  onChangeText={(text) => setEditForm({ ...editForm, country: text })}
                  placeholder={t.selectCountry}
                  placeholderTextColor={colors.placeholder}
                  textAlign={isRTL ? 'right' : 'left'}
                />
              </View>

              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.primary }, shadows.md]}
                onPress={handleSaveProfile}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>{t.saveProfile}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    ...typography.largeTitle,
    fontWeight: '700' as const,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl * 2,
  },
  profileCard: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  userName: {
    ...typography.title2,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
    fontWeight: '700' as const,
  },
  userEmail: {
    ...typography.subheadline,
    marginBottom: spacing.lg,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: 44,
  },
  editButtonText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '600' as const,
  },
  section: {
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  sectionHeader: {
    ...typography.caption1,
    fontWeight: '600' as const,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  settingTitle: {
    ...typography.body,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  settingValue: {
    ...typography.body,
  },
  languageList: {
    paddingLeft: spacing.xxxl + spacing.md,
  },
  settingItemRTL: {
    flexDirection: 'row-reverse',
  },
  settingLeftRTL: {
    flexDirection: 'row-reverse',
  },
  settingRightRTL: {
    flexDirection: 'row-reverse',
  },
  languageItem: {
    paddingVertical: spacing.md,
    paddingRight: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  languageText: {
    ...typography.body,
  },
  version: {
    ...typography.footnote,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    ...typography.title2,
    fontWeight: '700' as const,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: spacing.lg,
  },
  formGroup: {
    marginTop: spacing.lg,
  },
  label: {
    ...typography.subheadline,
    fontWeight: '600' as const,
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.body,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    minHeight: 44,
  },
  saveButton: {
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  saveButtonText: {
    ...typography.headline,
    color: '#FFFFFF',
    fontWeight: '700' as const,
  },
});
