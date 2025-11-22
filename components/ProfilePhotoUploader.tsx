import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Camera, User as UserIcon } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

interface ProfilePhotoUploaderProps {
  size?: number;
  editable?: boolean;
}

export default function ProfilePhotoUploader({ size = 100, editable = true }: ProfilePhotoUploaderProps) {
  const { colors } = useTheme();
  const { user, updateUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';

  const pickImage = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert(
          isRTL ? 'إذن مطلوب' : 'Permission Required',
          isRTL 
            ? 'يرجى منح إذن الوصول إلى الصور لتحميل صورة الملف الشخصي.'
            : 'Please grant photo library access to upload a profile photo.',
          [{ text: t.close }]
        );
        return;
      }

      setIsLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images' as any,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await updateUser({ profilePhoto: result.assets[0].uri });
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert(
        isRTL ? 'خطأ' : 'Error',
        isRTL 
          ? 'فشل تحميل الصورة. يرجى المحاولة مرة أخرى.'
          : 'Failed to upload photo. Please try again.',
        [{ text: t.close }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.photoContainer,
          { backgroundColor: colors.secondaryBackground },
          shadows.md,
          { width: size, height: size, borderRadius: size / 2 }
        ]}
        onPress={editable ? pickImage : undefined}
        disabled={!editable || isLoading}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={t.profilePhoto}
      >
        {user?.profilePhoto ? (
          <Image
            source={{ uri: user.profilePhoto }}
            style={[styles.photo, { width: size, height: size, borderRadius: size / 2 }]}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <UserIcon size={size * 0.5} color={colors.secondaryText} />
        )}
        {editable && (
          <View
            style={[
              styles.cameraButton,
              { backgroundColor: colors.primary },
              shadows.sm,
              { bottom: size * 0.05, right: size * 0.05 }
            ]}
          >
            <Camera size={16} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
      {editable && (
        <TouchableOpacity
          style={styles.changeButton}
          onPress={pickImage}
          disabled={isLoading}
          activeOpacity={0.7}
        >
          <Text style={[styles.changeText, { color: colors.primary }]}>
            {t.changePhoto}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  photoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  photo: {
    backgroundColor: '#E5E5EA',
  },
  cameraButton: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  changeButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  },
  changeText: {
    ...typography.subheadline,
    fontWeight: '600' as const,
  },
});
