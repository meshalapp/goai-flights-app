import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useTheme } from '@/providers/ThemeProvider';

interface SkeletonProps {
  width?: number | `${number}%` | 'auto';
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const { colors } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.separator,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const FlightCardSkeleton: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <View style={styles.cardHeader}>
        <Skeleton width={60} height={20} />
        <Skeleton width={80} height={24} />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.flightInfo}>
          <Skeleton width={40} height={32} />
          <Skeleton width={80} height={12} />
        </View>

        <View style={styles.flightDuration}>
          <Skeleton width={60} height={8} />
          <Skeleton width={40} height={4} />
        </View>

        <View style={styles.flightInfo}>
          <Skeleton width={40} height={32} />
          <Skeleton width={80} height={12} />
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.priceSection}>
          <Skeleton width={80} height={28} />
          <Skeleton width={60} height={12} />
        </View>
        <Skeleton width={100} height={44} borderRadius={12} />
      </View>
    </View>
  );
};

export const AirportSearchSkeleton: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 12, paddingHorizontal: 16 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View
          key={i}
          style={[
            styles.airportCard,
            { backgroundColor: colors.card, borderColor: colors.separator },
          ]}
        >
          <Skeleton width={48} height={48} borderRadius={10} />
          <View style={{ flex: 1, gap: 6 }}>
            <Skeleton width="60%" height={16} />
            <Skeleton width="80%" height={12} />
          </View>
          <Skeleton width={36} height={36} borderRadius={18} />
        </View>
      ))}
    </View>
  );
};

export const SearchFormSkeleton: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.searchCard, { backgroundColor: colors.card }]}>
      <View style={styles.tripTypeRow}>
        <Skeleton width="48%" height={44} borderRadius={12} />
        <Skeleton width="48%" height={44} borderRadius={12} />
      </View>

      <View style={[styles.locationCard, { backgroundColor: colors.secondaryBackground }]}>
        <Skeleton width="100%" height={48} />
        <View style={[styles.separator, { backgroundColor: colors.separator }]} />
        <Skeleton width="100%" height={48} />
      </View>

      <View style={styles.dateRow}>
        <Skeleton width="48%" height={80} borderRadius={12} />
        <Skeleton width="48%" height={80} borderRadius={12} />
      </View>

      <Skeleton width="100%" height={80} borderRadius={12} />
      <Skeleton width="100%" height={52} borderRadius={12} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  flightInfo: {
    alignItems: 'center',
    gap: 8,
  },
  flightDuration: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  priceSection: {
    gap: 4,
  },
  airportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  searchCard: {
    borderRadius: 20,
    padding: 16,
    gap: 16,
  },
  tripTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  locationCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  separator: {
    height: 1,
    marginHorizontal: 16,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default Skeleton;
