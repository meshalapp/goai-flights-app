import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { useBookings } from '@/providers/BookingProvider';
import { X } from 'lucide-react-native';

interface FlightSearchParams {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  cabinClass: string;
}

interface ProfessionalFlightSearchProps {
  searchParams: FlightSearchParams;
  onClose: () => void;
}

export const ProfessionalFlightSearch: React.FC<ProfessionalFlightSearchProps> = ({
  searchParams,
  onClose,
}) => {
  const { colors } = useTheme();
  const { user } = useUser();
  const { currency } = useBookings();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Build search URL
  const buildSearchUrl = useCallback(() => {
    // Format date from YYYY-MM-DD to YYYYMMDD
    const formatDate = (date: string) => {
      if (!date) return '';
      return date.replace(/-/g, '');
    };

    // Determine trip type
    const tripType = searchParams.returnDate ? '2' : '1';

    // Build hash parameters
    const hash = [
      searchParams.origin,
      searchParams.destination,
      formatDate(searchParams.departDate),
      searchParams.returnDate ? formatDate(searchParams.returnDate) : '',
      searchParams.adults.toString(),
      searchParams.children.toString(),
      searchParams.infants.toString(),
      searchParams.cabinClass === 'business' ? '1' : searchParams.cabinClass === 'first' ? '2' : '0',
      tripType,
    ].join('/');

    // Build query parameters
    const params = new URLSearchParams({
      lang: user?.language || 'ar',
      currency: currency || 'SAR',
      theme: 'light',
      with_request: '1',
      hide_form: 'true',
      auto_search: 'true',
    });

    // Use the seamless integration page
    const baseUrl = 'https://flights.goaiapp.com/goai-seamless.html';
    const url = `${baseUrl}#${hash}?${params.toString()}`;

    console.log('🔗 Search URL:', url);
    return url;
  }, [searchParams, user, currency]);

  // Handle WebView messages
  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('📨 WebView message:', data);

      switch (data.type) {
        case 'RESULTS_LOADED':
          setLoading(false);
          console.log('✅ Results loaded:', data.count);
          break;
        case 'ERROR':
          setError(true);
          setLoading(false);
          Alert.alert(
            user?.language === 'ar' ? 'خطأ' : 'Error',
            data.message || (user?.language === 'ar' ? 'حدث خطأ أثناء البحث' : 'An error occurred')
          );
          break;
      }
    } catch (e) {
      console.warn('Failed to parse message:', e);
    }
  }, [user]);

  // Handle errors
  const handleError = useCallback(() => {
    setError(true);
    setLoading(false);
    Alert.alert(
      user?.language === 'ar' ? 'خطأ في الاتصال' : 'Connection Error',
      user?.language === 'ar' ? 
        'تعذر تحميل نتائج البحث. تحقق من اتصالك بالإنترنت.' : 
        'Failed to load search results. Check your internet connection.',
      [
        {
          text: user?.language === 'ar' ? 'إعادة المحاولة' : 'Retry',
          onPress: () => {
            setError(false);
            setLoading(true);
          },
        },
        {
          text: user?.language === 'ar' ? 'إلغاء' : 'Cancel',
          onPress: onClose,
          style: 'cancel',
        },
      ]
    );
  }, [user, onClose]);

  return (
    <Modal
      animationType="slide"
      presentationStyle="fullScreen"
      visible={true}
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.separator }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {searchParams.origin} → {searchParams.destination}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Loading Overlay */}
        {loading && (
          <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.text }]}>
              {user?.language === 'ar' ? 'جاري البحث عن أفضل الرحلات...' : 'Searching for the best flights...'}
            </Text>
          </View>
        )}

        {/* WebView */}
        {!error && (
          <WebView
            source={{ uri: buildSearchUrl() }}
            onMessage={handleMessage}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => {
              // Give time for content to load
              setTimeout(() => setLoading(false), 2000);
            }}
            onError={handleError}
            onHttpError={handleError}
            style={styles.webView}
            // Enable JavaScript
            javaScriptEnabled={true}
            domStorageEnabled={true}
            // Performance
            startInLoadingState={true}
            cacheEnabled={true}
            // iOS specific
            allowsBackForwardNavigationGestures={false}
            // Android specific
            mixedContentMode="always"
          />
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              {user?.language === 'ar' ? 'حدث خطأ' : 'An Error Occurred'}
            </Text>
            <Text style={[styles.errorMessage, { color: colors.secondaryText }]}>
              {user?.language === 'ar' ? 
                'تعذر تحميل نتائج البحث. يرجى المحاولة مرة أخرى.' : 
                'Failed to load search results. Please try again.'}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                setError(false);
                setLoading(true);
              }}
            >
              <Text style={styles.retryButtonText}>
                {user?.language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  retryButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfessionalFlightSearch;
