import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Plane, Clock, Calendar, Users, ChevronRight, Star, TrendingUp } from 'lucide-react-native';
// WebBrowser removed - using in-app WebView instead
// import * as WebBrowser from 'expo-web-browser';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { useBookings } from '@/providers/BookingProvider';
import { translations } from '@/constants/translations';

const { width } = Dimensions.get('window');

interface FlightResult {
  id: string;
  airline: string;
  airlineLogo?: string;
  price: number;
  currency: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: number;
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  cabinClass: string;
  bookingUrl: string;
  rating?: number;
  discount?: number;
}

interface FlightSearchResultsProps {
  searchParams: {
    origin: string;
    destination: string;
    departDate: string;
    returnDate?: string;
    adults: number;
    children: number;
    infants: number;
    cabinClass: string;
  };
  onClose: () => void;
}

export default function FlightSearchResults({ searchParams, onClose }: FlightSearchResultsProps) {
  const { colors, activeTheme } = useTheme();
  const { user } = useUser();
  const { currency } = useBookings();
  const t = translations['ar']; // Force Arabic language only
  const isRTL = user?.language === 'ar';
  
  const [results, setResults] = useState<FlightResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'price' | 'duration' | 'rating'>('price');
  const [filterStops, setFilterStops] = useState<number | null>(null);

  // Fetch results from Travelpayouts API
  const fetchResults = async () => {
    try {
      setLoading(true);
      
      // Build API URL with all parameters
      const apiUrl = buildApiUrl();
      console.log('🔍 Fetching from:', apiUrl);
      
      // For production, use actual Travelpayouts API
      // For now, simulate with iframe approach but in background
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      // Transform data to our format
      const transformedResults = transformApiResults(data);
      setResults(transformedResults);
      
    } catch (error) {
      console.error('❌ Error fetching results:', error);
      // Fallback to WebView if API fails
      openWebViewFallback();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const buildApiUrl = () => {
    // Use Travelpayouts Search API
    const baseUrl = 'https://api.travelpayouts.com/v1/flight_search';
    const params = new URLSearchParams({
      origin: searchParams.origin,
      destination: searchParams.destination,
      depart_date: searchParams.departDate,
      return_date: searchParams.returnDate || '',
      adults: searchParams.adults.toString(),
      children: searchParams.children.toString(),
      infants: searchParams.infants.toString(),
      trip_class: searchParams.cabinClass,
      currency: currency,
      locale: 'ar', // Force Arabic language only
      marker: '586', // Your marker ID
      token: 'YOUR_API_TOKEN', // Add your API token
    });
    
    return `${baseUrl}?${params.toString()}`;
  };

  const transformApiResults = (apiData: any): FlightResult[] => {
    // Transform Travelpayouts API response to our format
    // This is a placeholder - adjust based on actual API response
    return apiData.data?.map((item: any) => ({
      id: item.id || Math.random().toString(),
      airline: item.airline || 'Unknown Airline',
      airlineLogo: item.airline_logo,
      price: item.price || 0,
      currency: currency,
      departTime: item.departure_at || '',
      arriveTime: item.arrival_at || '',
      duration: item.duration || '',
      stops: item.transfers || 0,
      origin: searchParams.origin,
      destination: searchParams.destination,
      departDate: searchParams.departDate,
      returnDate: searchParams.returnDate,
      cabinClass: searchParams.cabinClass,
      bookingUrl: item.link || '',
      rating: item.rating,
      discount: item.discount,
    })) || [];
  };

  const openWebViewFallback = () => {
    // Navigate to WebView screen instead of Safari
    const router = require('expo-router').useRouter();
    router.push({
      pathname: '/flights-results',
      params: {
        origin: searchParams.origin,
        destination: searchParams.destination,
        departDate: searchParams.departDate,
        returnDate: searchParams.returnDate || '',
        adults: searchParams.adults.toString(),
        children: searchParams.children.toString(),
        infants: searchParams.infants.toString(),
        cabin: searchParams.cabinClass,
        finalUrl: buildWebUrl(),
      },
    });
  };

  const buildWebUrl = () => {
    const hash = [
      searchParams.origin,
      searchParams.destination,
      searchParams.departDate.replace(/-/g, ''),
      searchParams.returnDate?.replace(/-/g, '') || '',
      searchParams.adults,
      searchParams.children,
      searchParams.infants,
      searchParams.cabinClass === 'business' ? '1' : '0',
    ].join('/');
    
    return `https://flights.goaiapp.com#${hash}?lang=${user?.language}&currency=${currency}`;
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchResults();
  };

  const handleBooking = async (result: FlightResult) => {
    // Navigate to WebView screen for booking
    const router = require('expo-router').useRouter();
    router.push({
      pathname: '/flights-results',
      params: {
        finalUrl: result.bookingUrl,
      },
    });
  };

  const sortedResults = [...results].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'duration':
        return parseInt(a.duration) - parseInt(b.duration);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      default:
        return 0;
    }
  });

  const filteredResults = filterStops !== null
    ? sortedResults.filter(r => r.stops === filterStops)
    : sortedResults;

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            {t.searchingFlights || 'Searching for flights...'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <BlurView intensity={95} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <ChevronRight size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {searchParams.origin} → {searchParams.destination}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {searchParams.departDate} • {searchParams.adults + searchParams.children} {t.passengers || 'Passengers'}
          </Text>
        </View>
      </BlurView>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
      >
        <TouchableOpacity 
          style={[styles.filterChip, sortBy === 'price' && styles.filterChipActive]}
          onPress={() => setSortBy('price')}
        >
          <Text style={styles.filterText}>{t.price || 'Price'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, sortBy === 'duration' && styles.filterChipActive]}
          onPress={() => setSortBy('duration')}
        >
          <Text style={styles.filterText}>{t.duration || 'Duration'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, filterStops === 0 && styles.filterChipActive]}
          onPress={() => setFilterStops(filterStops === 0 ? null : 0)}
        >
          <Text style={styles.filterText}>{t.nonstop || 'Nonstop'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Results */}
      <ScrollView
        style={styles.resultsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {filteredResults.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={[styles.noResultsText, { color: colors.textSecondary }]}>
              {t.noFlightsFound || 'No flights found'}
            </Text>
            <TouchableOpacity style={styles.fallbackButton} onPress={openWebViewFallback}>
              <Text style={styles.fallbackButtonText}>
                {t.searchOnWeb || 'Search on Web'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredResults.map((result) => (
            <TouchableOpacity
              key={result.id}
              style={[styles.resultCard, { backgroundColor: colors.card }]}
              onPress={() => handleBooking(result)}
            >
              {/* Airline Info */}
              <View style={styles.airlineRow}>
                {result.airlineLogo ? (
                  <Image source={{ uri: result.airlineLogo }} style={styles.airlineLogo} />
                ) : (
                  <View style={styles.airlineLogoPlaceholder}>
                    <Plane size={20} color={colors.primary} />
                  </View>
                )}
                <Text style={[styles.airlineName, { color: colors.text }]}>
                  {result.airline}
                </Text>
                {result.rating && (
                  <View style={styles.rating}>
                    <Star size={14} color="#FFD700" fill="#FFD700" />
                    <Text style={styles.ratingText}>{result.rating}</Text>
                  </View>
                )}
              </View>

              {/* Flight Times */}
              <View style={styles.flightTimesRow}>
                <View style={styles.timeBlock}>
                  <Text style={[styles.time, { color: colors.text }]}>
                    {result.departTime}
                  </Text>
                  <Text style={[styles.airport, { color: colors.textSecondary }]}>
                    {result.origin}
                  </Text>
                </View>
                
                <View style={styles.durationBlock}>
                  <Text style={[styles.duration, { color: colors.textSecondary }]}>
                    {result.duration}
                  </Text>
                  <View style={styles.flightLine}>
                    <View style={styles.dot} />
                    <View style={styles.line} />
                    {result.stops > 0 && (
                      <Text style={styles.stops}>{result.stops} stop{result.stops > 1 ? 's' : ''}</Text>
                    )}
                    <View style={styles.dot} />
                  </View>
                </View>
                
                <View style={styles.timeBlock}>
                  <Text style={[styles.time, { color: colors.text }]}>
                    {result.arriveTime}
                  </Text>
                  <Text style={[styles.airport, { color: colors.textSecondary }]}>
                    {result.destination}
                  </Text>
                </View>
              </View>

              {/* Price */}
              <View style={styles.priceRow}>
                <View style={styles.priceBlock}>
                  {result.discount && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>-{result.discount}%</Text>
                    </View>
                  )}
                  <Text style={[styles.price, { color: colors.primary }]}>
                    {result.currency} {result.price.toLocaleString()}
                  </Text>
                  <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>
                    {t.perPerson || 'per person'}
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    maxHeight: 60,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  noResults: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  noResultsText: {
    fontSize: 16,
    marginBottom: 20,
  },
  fallbackButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  fallbackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultCard: {
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  airlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  airlineLogo: {
    width: 32,
    height: 32,
    borderRadius: 4,
    marginRight: 8,
  },
  airlineLogoPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  airlineName: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  flightTimesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeBlock: {
    flex: 1,
  },
  time: {
    fontSize: 18,
    fontWeight: '700',
  },
  airport: {
    fontSize: 12,
    marginTop: 2,
  },
  durationBlock: {
    flex: 2,
    alignItems: 'center',
  },
  duration: {
    fontSize: 12,
    marginBottom: 4,
  },
  flightLine: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#007AFF',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  stops: {
    fontSize: 10,
    position: 'absolute',
    top: -15,
    backgroundColor: 'white',
    paddingHorizontal: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  discountBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
  },
  priceLabel: {
    fontSize: 12,
  },
});
