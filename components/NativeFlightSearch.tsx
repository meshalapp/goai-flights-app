import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { useBookings } from '@/providers/BookingProvider';

interface NativeFlightSearchProps {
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

export default function NativeFlightSearch({ searchParams, onClose }: NativeFlightSearchProps) {
  const { colors } = useTheme();
  const { user } = useUser();
  const { currency } = useBookings();
  const router = useRouter();

  useEffect(() => {
    // Navigate to WebView screen immediately
    openFlightSearchInWebView();
  }, []);

  const openFlightSearchInWebView = () => {
    try {
      // Format dates for URL
      const formatDate = (date: string) => date.replace(/-/g, '');
      
      // Build hash format URL for compatibility
      const hash = [
        searchParams.origin,
        searchParams.destination,
        formatDate(searchParams.departDate),
        searchParams.returnDate ? formatDate(searchParams.returnDate) : '',
        searchParams.adults.toString(),
        searchParams.children.toString(),
        searchParams.infants.toString(),
        searchParams.cabinClass === 'business' ? '1' : searchParams.cabinClass === 'first' ? '2' : '0',
      ].join('/');
      
      // Add query parameters
      const params = new URLSearchParams({
        lang: user?.language || 'ar',
        currency: currency || 'SAR',
        hide_form: 'true',
        auto_search: 'true',
        hide_search: '1',
        from_app: '1',
        embedded: 'true',
      });
      
      // Navigate to WebView screen with individual parameters
      router.push({
        pathname: '/flights-results',
        params: {
          origin: searchParams.origin,
          destination: searchParams.destination,
          date: searchParams.departDate,
          returnDate: searchParams.returnDate || '',
          adults: searchParams.adults.toString(),
          locale: user?.language || 'ar',
          currency: currency || 'SAR'
        }
      });
      
      // Close this component
      onClose();
      
    } catch (error) {
      console.error('❌ Error opening flight search:', error);
      onClose();
    }
  };

  // This component doesn't render anything visible
  // It just handles the navigation to WebView
  return <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
