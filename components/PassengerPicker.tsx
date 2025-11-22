import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  Animated,
} from 'react-native';
import { Users, X, Plus, Minus } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

interface PassengerCount {
  adults: number;
  children: number;
  infants: number;
}

interface PassengerPickerProps {
  value: PassengerCount;
  onSelect: (passengers: PassengerCount) => void;
  label: string;
  accessibilityLabel?: string;
}

export default function PassengerPicker({
  value,
  onSelect,
  label,
  accessibilityLabel,
}: PassengerPickerProps) {
  const { colors } = useTheme();
  const { user } = useUser();
  const isRTL = user?.language === 'ar';
  const insets = useSafeAreaInsets();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const slideAnim = useMemo(() => new Animated.Value(0), []);
  
  const t = translations['ar']; // Force Arabic language only

  const openModal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTempValue(value);
    setIsModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [slideAnim, value]);

  const closeModal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start(() => {
      setIsModalVisible(false);
    });
  }, [slideAnim]);

  const handleDone = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onSelect(tempValue);
    closeModal();
  }, [tempValue, onSelect, closeModal]);

  const updateCount = useCallback(
    (type: keyof PassengerCount, delta: number) => {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      setTempValue((prev) => {
        const newValue = Math.max(0, prev[type] + delta);

        if (type === 'adults' && newValue === 0 && prev.children + prev.infants > 0) {
          return prev;
        }

        if (type === 'adults') {
          return { ...prev, adults: Math.min(9, newValue) };
        }
        if (type === 'children') {
          return { ...prev, children: Math.min(9, newValue) };
        }
        if (type === 'infants') {
          return { ...prev, infants: Math.min(prev.adults, newValue) };
        }

        return prev;
      });
    },
    []
  );

  const getTotalPassengers = (passengers: PassengerCount) => {
    return passengers.adults + passengers.children + passengers.infants;
  };

  const formatPassengers = (passengers: PassengerCount) => {
    const total = getTotalPassengers(passengers);
    if (total === 0) return t.selectPassengers;
    if (total === 1) return `1 ${t.passenger}`;
    return `${total} ${t.passengers}`;
  };

  const modalTranslateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const passengerTypes = [
    {
      key: 'adults' as keyof PassengerCount,
      title: t.adults,
      subtitle: t.agesAdult,
      min: 1,
      max: 9,
    },
    {
      key: 'children' as keyof PassengerCount,
      title: t.children,
      subtitle: t.agesChild,
      min: 0,
      max: 9,
    },
    {
      key: 'infants' as keyof PassengerCount,
      title: t.infants,
      subtitle: t.agesInfant,
      min: 0,
      max: tempValue.adults,
    },
  ];

  const getTotalText = () => {
    const parts: string[] = [];
    if (tempValue.adults > 0) {
      parts.push(`${tempValue.adults} ${tempValue.adults === 1 ? t.adult : t.adults}`);
    }
    if (tempValue.children > 0) {
      parts.push(`${tempValue.children} ${tempValue.children === 1 ? t.child : t.children}`);
    }
    if (tempValue.infants > 0) {
      parts.push(`${tempValue.infants} ${tempValue.infants === 1 ? t.infant : t.infants}`);
    }
    return parts.join(', ');
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.pickerButton,
          {
            backgroundColor: colors.secondaryBackground,
            borderColor: colors.separator,
          },
        ]}
        onPress={openModal}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
      >
        <View style={[styles.pickerContent, isRTL && styles.pickerContentRTL]}>
          <Users size={20} color={getTotalPassengers(value) > 0 ? colors.primary : colors.secondaryText} />
          <View style={styles.pickerTextContainer}>
            <Text style={[
              styles.pickerLabel, 
              { 
                color: colors.secondaryText,
                writingDirection: isRTL ? 'rtl' : 'ltr',
                textAlign: isRTL ? 'right' : 'left'
              }
            ]}>{label}</Text>
            <Text
              style={[
                styles.pickerValue,
                {
                  color:
                    getTotalPassengers(value) > 0 ? colors.text : colors.placeholder,
                  writingDirection: isRTL ? 'rtl' : 'ltr',
                  textAlign: isRTL ? 'right' : 'left',
                },
              ]}
              numberOfLines={1}
            >
              {formatPassengers(value)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalBackdrop, { opacity: backdropOpacity }]}
          >
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={closeModal}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                paddingBottom: insets.bottom || spacing.lg,
                transform: [{ translateY: modalTranslateY }],
              },
              shadows.xl,
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={[styles.modalHandleBar, { backgroundColor: colors.separator }]} />
              <View style={[styles.modalHeaderContent, isRTL && styles.modalHeaderContentRTL]}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>{label}</Text>
                <TouchableOpacity
                  onPress={closeModal}
                  style={[styles.closeButton, { backgroundColor: colors.tertiaryBackground }]}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t.close}
                >
                  <X size={20} color={colors.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.passengersContainer}>
              {passengerTypes.map((type, index) => {
                const count = tempValue[type.key];
                const isMinDisabled = count <= type.min;
                const isMaxDisabled = count >= type.max;

                return (
                  <View
                    key={type.key}
                    style={[
                      styles.passengerRow,
                      index < passengerTypes.length - 1 && styles.passengerRowMargin,
                    ]}
                  >
                    <View style={[styles.passengerRowContent, isRTL && styles.passengerRowContentRTL]}>
                      <View style={[styles.passengerInfo, isRTL && { alignItems: 'flex-end' }]}>
                        <Text style={[
                          styles.passengerTitle, 
                          { 
                            color: colors.text,
                            writingDirection: isRTL ? 'rtl' : 'ltr',
                            textAlign: isRTL ? 'right' : 'left'
                          }
                        ]}>
                          {type.title}
                        </Text>
                        <Text style={[
                          styles.passengerSubtitle, 
                          { 
                            color: colors.secondaryText,
                            writingDirection: isRTL ? 'rtl' : 'ltr',
                            textAlign: isRTL ? 'right' : 'left'
                          }
                        ]}>
                          {type.subtitle}
                        </Text>
                      </View>

                      <View style={[styles.counterContainer, isRTL && styles.counterContainerRTL]}>
                        <TouchableOpacity
                          style={[
                            styles.counterButton,
                            {
                              backgroundColor: isMinDisabled ? colors.tertiaryBackground : colors.secondaryBackground,
                              borderColor: isMinDisabled ? colors.separator : colors.separator,
                              borderWidth: 1.5,
                            },
                            isMinDisabled && { opacity: 0.3 },
                          ]}
                          onPress={() => updateCount(type.key, -1)}
                          disabled={isMinDisabled}
                          activeOpacity={0.6}
                          accessibilityRole="button"
                          accessibilityLabel={`Decrease ${type.title}`}
                        >
                          <Minus 
                            size={20} 
                            color={colors.text}
                            strokeWidth={2}
                          />
                        </TouchableOpacity>

                        <Text style={[styles.counterText, { color: colors.text }]}>{count}</Text>

                        <TouchableOpacity
                          style={[
                            styles.counterButton,
                            {
                              backgroundColor: isMaxDisabled ? colors.tertiaryBackground : colors.secondaryBackground,
                              borderColor: isMaxDisabled ? colors.separator : colors.separator,
                              borderWidth: 1.5,
                            },
                            isMaxDisabled && { opacity: 0.3 },
                          ]}
                          onPress={() => updateCount(type.key, 1)}
                          disabled={isMaxDisabled}
                          activeOpacity={0.6}
                          accessibilityRole="button"
                          accessibilityLabel={`Increase ${type.title}`}
                        >
                          <Plus 
                            size={20} 
                            color={colors.text}
                            strokeWidth={2}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })}

              <View style={[styles.summaryContainer, { backgroundColor: colors.tertiaryBackground }, isRTL && { flexDirection: 'row-reverse' }]}>
                <Text style={[
                  styles.summaryLabel, 
                  { 
                    color: colors.secondaryText,
                    writingDirection: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }
                ]}>{t.total || 'Total'}:</Text>
                <Text style={[
                  styles.summaryValue, 
                  { 
                    color: colors.text,
                    writingDirection: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }
                ]}>{getTotalText()}</Text>
              </View>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.doneButton, { backgroundColor: colors.primary }, shadows.md]}
                onPress={handleDone}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t.done}
              >
                <Text style={styles.doneButtonText}>{t.done}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pickerButton: {
    borderRadius: radius.lg,
    minHeight: 72,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pickerContentRTL: {
    flexDirection: 'row-reverse',
  },
  pickerTextContainer: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  pickerLabel: {
    ...typography.caption1,
    fontWeight: '600' as const,
  },
  pickerValue: {
    ...typography.body,
    fontWeight: '500' as const,
    writingDirection: 'auto',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
  },
  modalHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  modalHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  modalHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalHeaderContentRTL: {
    flexDirection: 'row-reverse',
  },
  modalTitle: {
    ...typography.title2,
    fontWeight: '700' as const,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passengersContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  passengerRow: {
    paddingBottom: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(142, 142, 147, 0.2)',
  },
  passengerRowMargin: {
    marginBottom: spacing.md,
  },
  passengerRowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  passengerRowContentRTL: {
    flexDirection: 'row-reverse',
  },
  passengerInfo: {
    flex: 1,
    gap: 2,
  },
  passengerTitle: {
    ...typography.body,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  passengerSubtitle: {
    ...typography.footnote,
    fontSize: 13,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  counterContainerRTL: {
    flexDirection: 'row-reverse',
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    ...typography.body,
    fontSize: 16,
    fontWeight: '400' as const,
    minWidth: 32,
    textAlign: 'center',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    marginTop: spacing.md,
  },
  summaryLabel: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  summaryValue: {
    ...typography.body,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  doneButton: {
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  doneButtonText: {
    ...typography.headline,
    fontSize: 17,
    color: '#FFFFFF',
    fontWeight: '700' as const,
    letterSpacing: 0.3,
  },
});
