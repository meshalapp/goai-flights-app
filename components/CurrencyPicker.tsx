import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  Pressable,
  Platform as RNPlatform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { ChevronDown } from 'lucide-react-native';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { useBookings } from '@/providers/BookingProvider';
import { translations } from '@/constants/translations';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { currencies, findCurrencyByCode } from '@/constants/currencies';

const Platform = RNPlatform as typeof RNPlatform & { OS: 'ios' | 'android' | 'windows' | 'macos' | 'web' };

export default function CurrencyPicker() {
  const { colors } = useTheme();
  const { user } = useUser();
  const bookingsContext = useBookings();
  
  console.log('💱 CurrencyPicker render - bookingsContext:', bookingsContext);
  
  const { currency, setCurrency } = bookingsContext || { currency: 'SAR', setCurrency: () => {} };
  const [isOpen, setIsOpen] = useState(false);
  const modalSlideAnim = useRef(new Animated.Value(0)).current;

  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';

  console.log('💰 CurrencyPicker - currency:', currency);
  const selectedCurrency = findCurrencyByCode(currency);
  console.log('💸 CurrencyPicker - selectedCurrency:', selectedCurrency);

  const openModal = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsOpen(true);
    Animated.spring(modalSlideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeModal = () => {
    Animated.spring(modalSlideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start(() => {
      setIsOpen(false);
    });
  };

  const selectCurrency = (code: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrency(code);
    closeModal();
  };

  const modalTranslateY = modalSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1000, 0],
  });

  const modalBackdropOpacity = modalSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <>
      <TouchableOpacity
        style={[styles.currencyButton, isRTL && styles.currencyButtonRTL]}
        onPress={openModal}
        activeOpacity={0.7}
        accessibilityLabel={t.currency}
        accessibilityRole="button"
      >
        <Text style={[styles.currencyValue, { color: colors.secondaryText }]}>
          {selectedCurrency?.code || 'SAR'}
        </Text>
        <ChevronDown size={18} color={colors.secondaryText} strokeWidth={2} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalBackdrop,
              { opacity: modalBackdropOpacity },
            ]}
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={closeModal}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                transform: [{ translateY: modalTranslateY }],
              },
              shadows.xl,
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHandleBar} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {t.selectCurrency}
              </Text>
            </View>

            <ScrollView
              style={styles.currencyList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}
            >
              {currencies.map((curr) => {
                const isSelected = curr.code === currency;
                return (
                  <TouchableOpacity
                    key={curr.code}
                    style={[
                      styles.currencyItem,
                      { 
                        backgroundColor: isSelected ? colors.primary + '10' : colors.card,
                        borderColor: isSelected ? colors.primary : colors.separator,
                      },
                    ]}
                    onPress={() => selectCurrency(curr.code)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.currencyItemLeft, isRTL && styles.currencyItemLeftRTL]}>
                      <View style={[
                        styles.symbolContainer, 
                        { backgroundColor: colors.primary + (isSelected ? '20' : '10') }
                      ]}>
                        <Text style={[styles.symbolText, { color: colors.primary }]}>
                          {curr.symbol}
                        </Text>
                      </View>
                      <View style={[styles.currencyInfo, isRTL && styles.currencyInfoRTL]}>
                        <Text style={[
                          styles.currencyName, 
                          { color: colors.text },
                          isRTL && styles.textRTL
                        ]}>
                          {isRTL && curr.nameAr ? curr.nameAr : curr.name}
                        </Text>
                        <Text style={[
                          styles.currencyCodeSmall, 
                          { color: colors.secondaryText },
                          isRTL && styles.textRTL
                        ]}>
                          {curr.code}
                        </Text>
                      </View>
                    </View>
                    {isSelected && (
                      <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  currencyButtonRTL: {
    flexDirection: 'row-reverse',
  },
  currencyValue: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '500' as const,
  },
  currencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  currencyContentRTL: {
    flexDirection: 'row-reverse',
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyCode: {
    ...typography.footnote,
    fontSize: 14,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContent: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    maxHeight: '75%',
  },
  modalHeader: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  modalHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#C6C6C8',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    ...typography.title2,
    fontWeight: '700' as const,
    textAlign: 'center',
  },
  currencyList: {
    flex: 1,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    borderWidth: 1.5,
  },
  currencyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  currencyItemLeftRTL: {
    flexDirection: 'row-reverse',
  },
  symbolContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  currencyInfo: {
    flex: 1,
    gap: 2,
  },
  currencyInfoRTL: {
    alignItems: 'flex-end',
  },
  currencyName: {
    ...typography.body,
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  currencyCodeSmall: {
    ...typography.footnote,
    fontSize: 13,
  },
  textRTL: {
    textAlign: 'right',
    writingDirection: 'rtl' as const,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700' as const,
  },
});
