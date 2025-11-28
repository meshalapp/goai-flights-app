import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  I18nManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { X, Plane, Calendar, Clock, MapPin, Share, Download } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/providers/ThemeProvider';
import { useBookings } from '@/providers/BookingProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function TripDetailsScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const { bookings } = useBookings();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const t = translations['ar']; // Force Arabic language only
  const isRTL = I18nManager.isRTL;

  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen
          options={{
            headerShown: true,
            title: t.boardingPass,
            presentation: 'modal',
          }}
        />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>
            {t.bookingNotFound}
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }, shadows.md]}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>{t.close}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const flight = booking.flight ?? {
    from: booking.origin,
    to: booking.destination,
    departure: booking.departureDate,
    arrival: booking.returnDate || booking.departureDate,
    airline: '',
    flightNumber: '',
  };

  const handleShare = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    console.log('Share boarding pass');
  };

  const handleDownload = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    console.log('Download boarding pass');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t.boardingPass,
          presentation: 'modal',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerButton}
              activeOpacity={0.7}
            >
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.boardingPassCard, { backgroundColor: colors.card }, shadows.xl]}>
          <View style={[styles.statusBanner, { backgroundColor: colors.success }]}>
            <Text style={styles.statusText}>{t.confirmed}</Text>
          </View>

          <View style={styles.routeSection}>
            <View style={styles.airportContainer}>
              <Text style={[styles.airportCode, { color: colors.text }]}>{flight.from}</Text>
            </View>
            <View style={[styles.flightPathContainer, isRTL && styles.rtlRow]}>
              <View style={[styles.flightLine, { backgroundColor: colors.separator }]} />
              <Plane size={20} color={colors.primary} style={styles.planeIcon} />
              <View style={[styles.flightLine, { backgroundColor: colors.separator }]} />
            </View>
            <View style={styles.airportContainer}>
              <Text style={[styles.airportCode, { color: colors.text }]}>{flight.to}</Text>
            </View>
          </View>

          <View style={styles.divider}>
            {Array.from({ length: 20 }).map((_, i) => (
              <View
                key={i}
                style={[styles.dividerDot, { backgroundColor: colors.separator }]}
              />
            ))}
          </View>

          <View style={styles.detailsSection}>
            <View style={[styles.detailRow, isRTL && styles.rtlRow]}>
              <Calendar size={18} color={colors.secondaryText} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: colors.secondaryText }]}>
                  {t.departure}
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {new Date(flight.departure).toLocaleDateString('en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>

            <View style={[styles.detailRow, isRTL && styles.rtlRow]}>
              <Clock size={18} color={colors.secondaryText} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: colors.secondaryText }]}>
                  {t.duration}
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {flight.duration}
                </Text>
              </View>
            </View>

            <View style={[styles.detailRow, isRTL && styles.rtlRow]}>
              <MapPin size={18} color={colors.secondaryText} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: colors.secondaryText }]}>
                  Flight
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {flight.airline} {flight.flightNumber}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider}>
            {Array.from({ length: 20 }).map((_, i) => (
              <View
                key={i}
                style={[styles.dividerDot, { backgroundColor: colors.separator }]}
              />
            ))}
          </View>

          <View style={styles.confirmationSection}>
            <Text style={[styles.confirmationLabel, { color: colors.secondaryText }]}>
              {t.confirmation}
            </Text>
            <Text style={[styles.confirmationCode, { color: colors.text }]}>
              {booking.confirmationCode}
            </Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card }, shadows.md]}
            onPress={handleShare}
            activeOpacity={0.8}
          >
            <Share size={20} color={colors.primary} />
            <Text style={[styles.actionButtonText, { color: colors.text }]}>
              {t.share}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card }, shadows.md]}
            onPress={handleDownload}
            activeOpacity={0.8}
          >
            <Download size={20} color={colors.primary} />
            <Text style={[styles.actionButtonText, { color: colors.text }]}>
              {t.download}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    padding: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  errorText: {
    ...typography.title2,
    textAlign: 'center',
  },
  boardingPassCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  statusBanner: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  statusText: {
    ...typography.headline,
    color: '#FFFFFF',
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  routeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xxl,
  },
  airportContainer: {
    alignItems: 'center',
  },
  airportCode: {
    ...typography.largeTitle,
    fontWeight: '700' as const,
  },
  flightPathContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: spacing.lg,
  },
  flightLine: {
    height: 2,
    flex: 1,
  },
  planeIcon: {
    marginHorizontal: spacing.sm,
    transform: [{ rotate: '90deg' }],
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  divider: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.sm,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  detailsSection: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  detailContent: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  detailLabel: {
    ...typography.caption1,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    ...typography.body,
    fontWeight: '500' as const,
  },
  confirmationSection: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  confirmationLabel: {
    ...typography.caption1,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  confirmationCode: {
    ...typography.title1,
    fontWeight: '700' as const,
    letterSpacing: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    minHeight: 56,
  },
  actionButtonText: {
    ...typography.headline,
    fontWeight: '600' as const,
  },
  button: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    ...typography.headline,
    color: '#FFFFFF',
    fontWeight: '700' as const,
  },
});
