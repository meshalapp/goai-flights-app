import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Platform,
  Animated,
  Keyboard,
} from 'react-native';

import { MapPin, X, Plane } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { Airport, searchAirports } from '@/constants/airports';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

interface AirportPickerProps {
  value: Airport | null;
  onSelect: (airport: Airport) => void;
  placeholder: string;
  label: string;
  accessibilityLabel?: string;
}

export default function AirportPicker({
  value,
  onSelect,
  placeholder,
  label,
  accessibilityLabel,
}: AirportPickerProps) {
  const { colors } = useTheme();
  const { user } = useUser();
  const isArabic = user?.language === 'ar';
  const insets = useSafeAreaInsets();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const slideAnim = useMemo(() => new Animated.Value(0), []);
  
  const t = translations['ar']; // Force Arabic language only

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const results = searchAirports(searchQuery.trim());
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery]);

  const openModal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [slideAnim]);

  const closeModal = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Keyboard.dismiss();
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start(() => {
      setIsModalVisible(false);
      setSearchQuery('');
      setSuggestions([]);
    });
  }, [slideAnim]);

  const handleSelectAirport = useCallback(
    (airport: Airport) => {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      onSelect(airport);
      closeModal();
    },
    [onSelect, closeModal]
  );

  const modalTranslateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const renderAirportItem = useCallback(
    ({ item }: { item: Airport }) => {
      const isArabic = user?.language === 'ar';
      const cityName = isArabic && item.cityAr ? item.cityAr : item.city;
      const airportName = isArabic && item.nameAr ? item.nameAr : item.name;
      const countryName = isArabic && item.countryAr ? item.countryAr : item.country;

      return (
        <TouchableOpacity
          style={[styles.airportItem, { borderBottomColor: colors.separator }, isArabic && { flexDirection: 'row-reverse' }]}
          onPress={() => handleSelectAirport(item)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Select ${cityName} ${item.code}`}
        >
          <View style={[styles.airportIconContainer, { backgroundColor: colors.primary + '15' }]}>
            <Plane size={20} color={colors.primary} />
          </View>
          <View style={[styles.airportInfo, isArabic && { alignItems: 'flex-end' }]}>
            <Text style={[
              styles.airportCity, 
              { 
                color: colors.text,
                writingDirection: isArabic ? 'rtl' : 'ltr',
                textAlign: isArabic ? 'right' : 'left'
              }
            ]}>{cityName}</Text>
            <Text style={[
              styles.airportDetails, 
              { 
                color: colors.secondaryText,
                writingDirection: isArabic ? 'rtl' : 'ltr',
                textAlign: isArabic ? 'right' : 'left'
              }
            ]}>
              {airportName} • {countryName}
            </Text>
          </View>
          <Text style={[styles.airportCode, { color: colors.primary }]}>{item.code}</Text>
        </TouchableOpacity>
      );
    },
    [colors, handleSelectAirport, user?.language]
  );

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
        <View style={styles.pickerContent}>
          <MapPin size={20} color={value ? colors.primary : colors.secondaryText} />
          <View style={styles.pickerTextContainer}>
            <Text style={[
              styles.pickerLabel, 
              { 
                color: colors.secondaryText,
                writingDirection: isArabic ? 'rtl' : 'ltr',
                textAlign: isArabic ? 'right' : 'left'
              }
            ]}>{label}</Text>
            <Text
              style={[
                styles.pickerValue,
                { 
                  color: value ? colors.text : colors.placeholder,
                  writingDirection: isArabic ? 'rtl' : 'ltr',
                  textAlign: isArabic ? 'right' : 'left'
                },
              ]}
              numberOfLines={1}
            >
              {value ? `${user?.language === 'ar' && value.cityAr ? value.cityAr : value.city} (${value.code})` : placeholder}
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
            style={[
              styles.modalBackdrop,
              { opacity: backdropOpacity },
            ]}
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
              <View style={[styles.modalHeaderContent, isArabic && { flexDirection: 'row-reverse' }]}>
                <Text style={[
                  styles.modalTitle, 
                  { 
                    color: colors.text,
                    writingDirection: isArabic ? 'rtl' : 'ltr',
                    textAlign: isArabic ? 'right' : 'left'
                  }
                ]}>{label}</Text>
                <TouchableOpacity
                  onPress={closeModal}
                  style={[styles.closeButton, { backgroundColor: colors.secondaryBackground }]}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t.close}
                >
                  <X size={20} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.searchContainer, { backgroundColor: colors.secondaryBackground }]}>
              <MapPin size={20} color={colors.secondaryText} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder={t.searchAirports}
                placeholderTextColor={colors.placeholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel={t.searchAirports}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.clearButton}
                  activeOpacity={0.7}
                >
                  <X size={18} color={colors.secondaryText} />
                </TouchableOpacity>
              )}
            </View>

            {searchQuery.trim().length > 0 ? (
              suggestions.length > 0 ? (
                <FlatList
                  data={suggestions}
                  renderItem={renderAirportItem}
                  keyExtractor={(item) => item.code}
                  style={styles.airportList}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                />
              ) : (
                <View style={styles.emptyState}>
                  <Plane size={48} color={colors.secondaryText} opacity={0.3} />
                  <Text style={[styles.emptyStateText, { color: colors.secondaryText }]}>
                    {t.noAirportsFound}
                  </Text>
                </View>
              )
            ) : (
              <View style={styles.emptyState}>
                <Plane size={48} color={colors.secondaryText} opacity={0.3} />
                <Text style={[styles.emptyStateText, { color: colors.secondaryText }]}>
                  {t.startTypingSearch}
                </Text>
              </View>
            )}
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
    maxHeight: '85%',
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    minHeight: 48,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
  },
  clearButton: {
    padding: spacing.xs,
  },
  airportList: {
    flex: 1,
  },
  airportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 72,
  },
  airportIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  airportInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  airportCity: {
    ...typography.body,
    fontWeight: '600' as const,
  },
  airportDetails: {
    ...typography.footnote,
  },
  airportCode: {
    ...typography.title3,
    fontWeight: '700' as const,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  emptyStateText: {
    ...typography.body,
    textAlign: 'center',
  },
});
