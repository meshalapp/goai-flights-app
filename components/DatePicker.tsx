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
import { Calendar, X, ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';

interface DatePickerProps {
  value: Date | null;
  onSelect: (date: Date) => void;
  label: string;
  placeholder: string;
  minimumDate?: Date;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export default function DatePicker({
  value,
  onSelect,
  label,
  placeholder,
  minimumDate = new Date(),
  accessibilityLabel,
  disabled = false,
}: DatePickerProps) {
  const { colors } = useTheme();
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value || new Date());
  const slideAnim = useMemo(() => new Animated.Value(0), []);

  const openModal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth(value || new Date());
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

  const handleSelectDate = useCallback(
    (date: Date) => {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      onSelect(date);
      closeModal();
    },
    [onSelect, closeModal]
  );

  const formatDate = (date: Date | null) => {
    if (!date) return placeholder;
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      calendar: 'gregory',
    };
    // Use the correct locale based on user's selected language
    const locale = user?.language === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-US';
    return date.toLocaleDateString(locale, options);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const goToPreviousMonth = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const goToNextMonth = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const isDateDisabled = (date: Date | null) => {
    if (!date) return true;
    if (minimumDate) {
      const minDate = new Date(minimumDate);
      minDate.setHours(0, 0, 0, 0);
      const checkDate = new Date(date);
      checkDate.setHours(0, 0, 0, 0);
      return checkDate < minDate;
    }
    return false;
  };

  const isDateSelected = (date: Date | null) => {
    if (!date || !value) return false;
    return (
      date.getDate() === value.getDate() &&
      date.getMonth() === value.getMonth() &&
      date.getFullYear() === value.getFullYear()
    );
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const modalTranslateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const isRTL = user?.language === 'ar';
  const locale = 'ar'; // Force Arabic language only
  const weekDays = isRTL 
    ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthYearText = currentMonth.toLocaleDateString(
    isRTL ? 'ar-SA-u-ca-gregory' : 'en-US', 
    {
      month: 'long',
      year: 'numeric',
    }
  );

  const days = getDaysInMonth(currentMonth);

  return (
    <>
      <TouchableOpacity
        style={[
          styles.pickerButton,
          {
            backgroundColor: colors.secondaryBackground,
            borderColor: colors.separator,
          },
          disabled && { opacity: 0.5 },
        ]}
        onPress={openModal}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        disabled={disabled}
      >
        <View style={[styles.pickerContent, isRTL && styles.pickerContentRTL]}>
          <Calendar size={20} color={value ? colors.primary : colors.secondaryText} />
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
                  color: value ? colors.text : colors.placeholder,
                  writingDirection: isRTL ? 'rtl' : 'ltr',
                  textAlign: isRTL ? 'right' : 'left'
                },
              ]}
              numberOfLines={1}
            >
              {formatDate(value)}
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
              <View style={styles.modalHandleBar} />
              <View style={[styles.modalHeaderContent, isRTL && styles.modalHeaderContentRTL]}>
                <Text style={[
                  styles.modalTitle, 
                  { 
                    color: colors.text,
                    writingDirection: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }
                ]}>{label}</Text>
                <TouchableOpacity
                  onPress={closeModal}
                  style={[styles.closeButton, { backgroundColor: colors.secondaryBackground }]}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <X size={20} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.calendarContainer}>
              <View style={styles.monthNavigation}>
                <TouchableOpacity
                  onPress={goToPreviousMonth}
                  style={[styles.navButton, { backgroundColor: colors.secondaryBackground }]}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Previous month"
                >
                  <ChevronLeft size={20} color={colors.text} />
                </TouchableOpacity>
                <Text style={[
                  styles.monthYearText, 
                  { 
                    color: colors.text,
                    writingDirection: isRTL ? 'rtl' : 'ltr',
                    textAlign: isRTL ? 'right' : 'left'
                  }
                ]}>
                  {monthYearText}
                </Text>
                <TouchableOpacity
                  onPress={goToNextMonth}
                  style={[styles.navButton, { backgroundColor: colors.secondaryBackground }]}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Next month"
                >
                  <ChevronRight size={20} color={colors.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.weekDaysContainer}>
                {weekDays.map((day) => (
                  <View key={day} style={styles.weekDayCell}>
                    <Text style={[styles.weekDayText, { color: colors.secondaryText }]}>
                      {day}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {days.map((day, index) => {
                  const disabled = isDateDisabled(day);
                  const selected = isDateSelected(day);
                  const today = isToday(day);

                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dayCell,
                        selected && [styles.selectedDay, { backgroundColor: colors.primary }],
                        today &&
                          !selected && [
                            styles.todayDay,
                            { borderColor: colors.primary, borderWidth: 2 },
                          ],
                      ]}
                      onPress={() => day && !disabled && handleSelectDate(day)}
                      disabled={disabled || !day}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={day ? day.toDateString() : undefined}
                      accessibilityState={{ disabled: disabled || !day, selected }}
                    >
                      {day && (
                        <Text
                          style={[
                            styles.dayText,
                            {
                              color: disabled
                                ? colors.tertiaryText
                                : selected
                                ? '#FFFFFF'
                                : colors.text,
                            },
                            today && !selected && { color: colors.primary, fontWeight: '700' as const },
                          ]}
                        >
                          {day.getDate()}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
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
    borderWidth: 1,
    minHeight: 64,
    justifyContent: 'center',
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
    backgroundColor: '#C6C6C8',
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
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthYearText: {
    ...typography.headline,
    fontWeight: '600' as const,
  },
  weekDaysContainer: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  weekDayText: {
    ...typography.footnote,
    fontWeight: '600' as const,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    marginVertical: spacing.xs / 2,
  },
  selectedDay: {
    elevation: 2,
  },
  todayDay: {},
  dayText: {
    ...typography.body,
    fontWeight: '500' as const,
  },
});
