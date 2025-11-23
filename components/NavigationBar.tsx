import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { ArrowLeft, Share2, X } from 'lucide-react-native';

interface NavigationBarProps {
  url?: string;
  onClose?: () => void;
}

export default function NavigationBar({ url, onClose }: NavigationBarProps) {
  const router = useRouter();
  const { colors, activeTheme } = useTheme();
  const { user } = useUser();

  const handleBack = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/(tabs)');
    }
  };

  const handleShare = async () => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const shareUrl = url || 'https://flights.goaiapp.com/?lang=ar&locale=ar&language=ar&currency=SAR';
      const isArabic = user?.language === 'ar';
      const result = await Share.share({
        message: isArabic 
          ? `تحقق من هذه الرحلات المميزة على GOAI Flights!\n${shareUrl}`
          : `Check out these amazing flights on GOAI Flights!\n${shareUrl}`,
        url: shareUrl,
        title: isArabic ? 'GOAI Flights - رحلات مميزة' : 'GOAI Flights - Amazing Deals',
      });

      if (result.action === Share.sharedAction) {
        console.log('Shared successfully');
      }
    } catch (error: any) {
      const isArabic = user?.language === 'ar';
      Alert.alert(
        isArabic ? 'خطأ' : 'Error', 
        isArabic ? 'حدث خطأ أثناء المشاركة' : 'An error occurred while sharing'
      );
    }
  };

  const handleClose = () => {
    console.log('🔙 NavigationBar: Close button pressed');
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (onClose) {
      console.log('✅ NavigationBar: Calling onClose callback');
      onClose();
    } else {
      console.log('➡️ NavigationBar: Navigating to tabs');
      router.push('/(tabs)');
    }
  };

  return (
    <View style={[styles.navigationBar, { backgroundColor: colors.background }]}>
      <BlurView 
        intensity={90} 
        tint={activeTheme}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Back Button */}
      <TouchableOpacity 
        onPress={handleBack} 
        style={styles.navButton}
        activeOpacity={0.7}
      >
        <View style={[styles.navButtonCircle, { backgroundColor: colors.card }]}>
          <ArrowLeft size={20} color={colors.primary} strokeWidth={2.5} />
        </View>
      </TouchableOpacity>
      
      {/* Title */}
      <View style={styles.navTitleContainer}>
        <Text style={[styles.navTitle, { color: colors.text }]}>
          {user?.language === 'ar' ? 'نتائج البحث' : 'Search Results'}
        </Text>
        <Text style={[styles.navSubtitle, { color: colors.secondaryText }]}>
          GOAI Flights
        </Text>
      </View>
      
      {/* Right Actions */}
      <View style={styles.navRightActions}>
        {/* Share Button */}
        <TouchableOpacity 
          onPress={handleShare}
          style={styles.navActionButton}
          activeOpacity={0.7}
        >
          <Share2 size={20} color={colors.primary} strokeWidth={2} />
          <Text style={[styles.navActionText, { color: colors.primary }]}>
            {user?.language === 'ar' ? 'مشاركة' : 'Share'}
          </Text>
        </TouchableOpacity>
        
        {/* Close Button */}
        <TouchableOpacity 
          onPress={handleClose}
          style={[styles.navActionButton, { marginLeft: 12 }]}
          activeOpacity={0.7}
        >
          <X size={20} color={colors.primary} strokeWidth={2} />
          <Text style={[styles.navActionText, { color: colors.primary }]}>
            {user?.language === 'ar' ? 'إغلاق' : 'Close'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navigationBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 88,
    paddingTop: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 100,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  navButton: {
    padding: 4,
  },
  navButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 2,
  },
  navSubtitle: {
    fontSize: 12,
    fontWeight: '400',
    opacity: 0.7,
  },
  navRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  navActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
