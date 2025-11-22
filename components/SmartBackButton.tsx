import React from 'react';
import { TouchableOpacity, Text, View, Platform } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import useSmartNavigation from '@/hooks/useSmartNavigation';

interface SmartBackButtonProps {
  title?: string;
  showIcon?: boolean;
  style?: any;
  textStyle?: any;
  onPress?: () => void;
  fallbackRoute?: string;
}

/**
 * 🎯 Smart Back Button Component
 * زر رجوع ذكي مع ردود فعل لمسية وتنقل متقدم
 */
export const SmartBackButton: React.FC<SmartBackButtonProps> = ({
  title = "رجوع",
  showIcon = true,
  style,
  textStyle,
  onPress,
  fallbackRoute = '/(tabs)'
}) => {
  const { colors } = useTheme();
  const { smartGoBack } = useSmartNavigation({
    enableHaptics: true,
    enableAnalytics: true,
    fallbackRoute
  });

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      smartGoBack();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 8,
          backgroundColor: 'transparent',
        },
        style
      ]}
      accessibilityLabel={`${title} للصفحة السابقة`}
      accessibilityRole="button"
      accessibilityHint="اضغط للعودة إلى الصفحة السابقة"
    >
      {showIcon && (
        <ChevronRight 
          size={20} 
          color={colors.primary} 
          style={{ 
            transform: [{ scaleX: -1 }], // Flip for RTL
            marginLeft: 4
          }} 
        />
      )}
      <Text
        style={[
          {
            fontSize: 16,
            color: colors.primary,
            fontWeight: '500',
            textAlign: 'right',
          },
          textStyle
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * 🎯 Smart Back Header Component
 * مكون رأس ذكي مع زر الرجوع
 */
interface SmartBackHeaderProps {
  title: string;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
  onBackPress?: () => void;
  fallbackRoute?: string;
}

export const SmartBackHeader: React.FC<SmartBackHeaderProps> = ({
  title,
  showBackButton = true,
  rightComponent,
  onBackPress,
  fallbackRoute = '/(tabs)'
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.separator,
      }}
    >
      {/* Right side - Back button (RTL) */}
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        {showBackButton && (
          <SmartBackButton
            onPress={onBackPress}
            fallbackRoute={fallbackRoute}
            style={{ paddingHorizontal: 0 }}
          />
        )}
      </View>

      {/* Center - Title */}
      <View style={{ flex: 2, alignItems: 'center' }}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            color: colors.text,
            textAlign: 'center',
          }}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>

      {/* Left side - Right component (RTL) */}
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        {rightComponent}
      </View>
    </View>
  );
};

/**
 * 🎯 Floating Smart Back Button
 * زر رجوع عائم للشاشات بدون رأس
 */
interface FloatingSmartBackButtonProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  onPress?: () => void;
  fallbackRoute?: string;
}

export const FloatingSmartBackButton: React.FC<FloatingSmartBackButtonProps> = ({
  position = 'top-right',
  onPress,
  fallbackRoute = '/(tabs)'
}) => {
  const { colors } = useTheme();

  const getPositionStyle = () => {
    const baseStyle = {
      position: 'absolute' as const,
      zIndex: 1000,
      borderRadius: 25,
      width: 50,
      height: 50,
      backgroundColor: colors.background,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    };

    switch (position) {
      case 'top-right':
        return { ...baseStyle, top: 50, right: 16 };
      case 'top-left':
        return { ...baseStyle, top: 50, left: 16 };
      case 'bottom-right':
        return { ...baseStyle, bottom: 50, right: 16 };
      case 'bottom-left':
        return { ...baseStyle, bottom: 50, left: 16 };
      default:
        return { ...baseStyle, top: 50, right: 16 };
    }
  };

  return (
    <SmartBackButton
      showIcon={true}
      title=""
      onPress={onPress}
      fallbackRoute={fallbackRoute}
      style={[
        getPositionStyle(),
        {
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 0,
        }
      ]}
    />
  );
};

export default SmartBackButton;
