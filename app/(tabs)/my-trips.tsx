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
import { Plane, ChevronRight, Calendar } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useBookings } from '@/providers/BookingProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { translations } from '@/constants/translations';

export default function MyTripsScreen() {
  const { colors } = useTheme();
  const { bookings } = useBookings();
  const { user } = useUser();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const t = translations['ar']; // Force Arabic language only
  const isRTL = I18nManager.isRTL;

  const upcomingTrips = bookings.filter((b) => b.status === 'upcoming');
  const pastTrips = bookings.filter((b) => b.status === 'completed');

  const handleTripPress = (bookingId: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/trip-details?id=${bookingId}`);
  };

  const renderTripCard = (booking: typeof bookings[0]) => {
    const flight = booking.flight ?? {
      from: booking.origin,
      to: booking.destination,
      departure: booking.departureDate,
      arrival: booking.returnDate || booking.departureDate,
      airline: '',
      flightNumber: '',
    };
    const isUpcoming = booking.status === 'upcoming';

    return (
      <TouchableOpacity
        key={booking.id}
        style={[
          styles.card,
          { backgroundColor: colors.card },
          shadows.md,
          isRTL && styles.cardRTL,
        ]}
        onPress={() => handleTripPress(booking.id)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Flight from ${flight.from} to ${flight.to}`}
      >
        <View style={styles.cardContent}>
          <View style={[styles.routeSection, isRTL && styles.routeSectionRTL]}>
            <View style={styles.airportInfo}>
              <Text style={[styles.airportCode, { color: colors.text }]}>
                {flight.from}
              </Text>
              <Text style={[styles.timeText, { color: colors.secondaryText }]}>
                {new Date(flight.departure).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>

            <View style={styles.flightIcon}>
              <View style={[styles.routeLine, { backgroundColor: colors.separator }]} />
              <View style={[styles.planeWrapper, { backgroundColor: colors.secondaryBackground }]}>
                <Plane size={16} color={colors.primary} style={[styles.planeIconRotated, isRTL && { transform: [{ rotate: '-90deg' }] }]} />
              </View>
              <View style={[styles.routeLine, { backgroundColor: colors.separator }]} />
            </View>

            <View style={styles.airportInfo}>
              <Text style={[styles.airportCode, { color: colors.text }]}>
                {flight.to}
              </Text>
              <Text style={[styles.timeText, { color: colors.secondaryText }]}>
                {new Date(flight.arrival).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>

          <View style={[styles.flightDetails, isRTL && styles.flightDetailsRTL]}>
            <View style={[styles.dateContainer, isRTL && styles.rtlRow]}>
              <Calendar size={14} color={colors.secondaryText} />
              <Text style={[styles.dateText, { color: colors.secondaryText }]}>
                {new Date(flight.departure).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>

            <Text style={[styles.flightInfo, { color: colors.secondaryText }]}>
              {flight.airline} • {flight.flightNumber}
            </Text>
          </View>

          {isUpcoming && (
            <View style={[styles.statusBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.statusText}>{t.upcomingStatus}</Text>
            </View>
          )}
        </View>

        <View style={[styles.cardArrow, { backgroundColor: colors.secondaryBackground }, isRTL && styles.cardArrowRTL]}>
          <ChevronRight size={20} color={colors.text} style={isRTL ? { transform: [{ rotate: '180deg' }] } : undefined} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Text style={[styles.title, { color: colors.text }]}>{t.myTrips}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {upcomingTrips.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.upcoming}
            </Text>
            {upcomingTrips.map(renderTripCard)}
          </View>
        )}

        {pastTrips.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.pastTrips}
            </Text>
            {pastTrips.map(renderTripCard)}
          </View>
        )}

        {bookings.length === 0 && (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.secondaryBackground }]}>
              <Plane size={48} color={colors.secondaryText} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {t.noTripsYet}
            </Text>
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>
              {t.bookFirstFlight}
            </Text>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }, shadows.md]}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                router.push('/');
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{t.searchFlights}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    ...typography.largeTitle,
    fontWeight: '700' as const,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl * 2,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    ...typography.title3,
    fontWeight: '700' as const,
    marginBottom: spacing.lg,
  },
  card: {
    flexDirection: 'row',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    gap: spacing.md,
  },
  routeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  airportInfo: {
    alignItems: 'center',
    flex: 1,
  },
  airportCode: {
    ...typography.title2,
    fontWeight: '700' as const,
  },
  timeText: {
    ...typography.caption1,
    marginTop: spacing.xs,
  },
  flightIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  routeLine: {
    height: 1,
    flex: 1,
  },
  planeWrapper: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.xs,
  },
  planeIconRotated: {
    transform: [{ rotate: '90deg' }],
  },
  flightDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  dateText: {
    ...typography.subheadline,
  },
  flightInfo: {
    ...typography.subheadline,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  statusText: {
    ...typography.caption1,
    color: '#FFFFFF',
    fontWeight: '700' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardArrow: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  cardRTL: {
    flexDirection: 'row-reverse',
  },
  cardArrowRTL: {
    marginLeft: 0,
    marginRight: spacing.sm,
  },
  routeSectionRTL: {
    flexDirection: 'row-reverse',
  },
  flightDetailsRTL: {
    flexDirection: 'row-reverse',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl * 2,
    gap: spacing.lg,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...typography.title2,
    fontWeight: '700' as const,
  },
  emptyText: {
    ...typography.body,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  button: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    marginTop: spacing.md,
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
