import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform as RNPlatform,
  TextInput,
  Alert,
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  LayoutAnimation,
  UIManager,
  Dimensions,
  I18nManager,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  MapPin,
  Calendar,
  Users as UsersIcon,
  ChevronDown,
  ChevronUp,
  Navigation,
  Locate,
  Search,
  X,
  ArrowRight,
  ArrowLeft,
  ArrowUpDown,
  Plane,
  Sparkles,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
// WebBrowser removed - using in-app WebView instead
// import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { typography, spacing, radius, shadows } from '@/constants/theme';
import { Airport, searchAirports, findNearestAirport } from '@/constants/airports';
import { translations } from '@/constants/translations';
import DatePicker from '@/components/DatePicker';
import PassengerPicker from '@/components/PassengerPicker';
import { useBookings } from '@/providers/BookingProvider';
import LuxuryFlightTransition from '@/components/LuxuryFlightTransition';
import FlightSearchResults from '@/components/FlightSearchResults';
import FlightSearchService from '@/services/FlightSearchService';

const Platform = RNPlatform as typeof RNPlatform & { OS: 'ios' | 'android' | 'windows' | 'macos' | 'web' };

interface PassengerCount {
  adults: number;
  children: number;
  infants: number;
}

interface SearchFormData {
  from: Airport | null;
  to: Airport | null;
  tripType: 'one-way' | 'round-trip';
  date: string | null;
  returnDate: string | null;
  passengers: PassengerCount;
}

const SEARCH_FORM_STORAGE_KEY = '@goai:search_form';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { user } = useUser();
  const { currency } = useBookings();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  const t = translations['ar']; // Force Arabic language only
  const isRTL = I18nManager.isRTL;
  const isNative = Platform.OS === 'ios' || Platform.OS === 'android';
  
  const [from, setFrom] = useState<Airport | null>(null);
  const [to, setTo] = useState<Airport | null>(null);
  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('one-way');
  const [date, setDate] = useState<Date | null>(null);
  const [returnDate, setReturnDate] = useState<Date | null>(null);
  const [passengers, setPassengers] = useState<PassengerCount>({
    adults: 1,
    children: 0,
    infants: 0,
  });
  const [focusedField, setFocusedField] = useState<'from' | 'to' | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showLocationPermissionModal, setShowLocationPermissionModal] = useState(false);
  const [isLoadingSearchForm, setIsLoadingSearchForm] = useState(true);

  const [showWebView, setShowWebView] = useState(false);
  const [webViewSearchParams, setWebViewSearchParams] = useState<any>(null);
  
  const fieldFocusAnim = useRef(new Animated.Value(0)).current;
  const searchButtonScale = useRef(new Animated.Value(1)).current;
  const modalSlideAnim = useRef(new Animated.Value(0)).current;
  const swapRotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadSearchForm();
  }, []);

  useEffect(() => {
    if (isLoadingSearchForm || from) return;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;

        const loc = await Location.getCurrentPositionAsync({});
        const nearestAirport = findNearestAirport(
          loc.coords.latitude,
          loc.coords.longitude
        );

        if (nearestAirport) setFrom(nearestAirport);
      } catch (e) {
        console.log("AUTO-LOCATION error:", e);
      }
    })();
  }, [isLoadingSearchForm, from]);

  const loadSearchForm = async () => {
    try {
      const stored = await AsyncStorage.getItem(SEARCH_FORM_STORAGE_KEY);
      if (stored) {
        const formData: SearchFormData = JSON.parse(stored);
        console.log('📝 Loaded search form from storage:', formData);
        
        if (formData.from) setFrom(formData.from);
        if (formData.to) setTo(formData.to);
        if (formData.tripType) setTripType(formData.tripType);
        if (formData.date) setDate(new Date(formData.date));
        if (formData.returnDate) setReturnDate(new Date(formData.returnDate));
        if (formData.passengers) setPassengers(formData.passengers);
      }
    } catch (error) {
      console.error('Failed to load search form:', error);
    } finally {
      setIsLoadingSearchForm(false);
    }
  };

  const saveSearchForm = async () => {
    try {
      const formData: SearchFormData = {
        from,
        to,
        tripType,
        date: date ? date.toISOString() : null,
        returnDate: returnDate ? returnDate.toISOString() : null,
        passengers,
      };
      await AsyncStorage.setItem(SEARCH_FORM_STORAGE_KEY, JSON.stringify(formData));
      console.log('💾 Saved search form to storage');
    } catch (error) {
      console.error('Failed to save search form:', error);
    }
  };

  useEffect(() => {
    if (!isLoadingSearchForm) {
      saveSearchForm();
    }
  }, [from, to, tripType, date, returnDate, passengers, isLoadingSearchForm]);

  const fromSuggestions = useMemo(() => {
    console.log('👉 fromQuery:', fromQuery);
    if (fromQuery.trim().length === 0) {
      console.log('📊 fromSuggestions: empty query, returning empty array');
      return [];
    }
    const results = searchAirports(fromQuery);
    console.log('📊 fromSuggestions results:', results.length);
    return results.slice(0, 8);
  }, [fromQuery]);

  const toSuggestions = useMemo(() => {
    console.log('👉 toQuery:', toQuery);
    if (toQuery.trim().length === 0) {
      console.log('📊 toSuggestions: empty query, returning empty array');
      return [];
    }
    const results = searchAirports(toQuery);
    console.log('📊 toSuggestions results:', results.length);
    return results.slice(0, 8);
  }, [toQuery]);

  useEffect(() => {
    if (focusedField) {
      Animated.spring(fieldFocusAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
      
      Animated.spring(modalSlideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.spring(fieldFocusAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }).start();
      
      Animated.spring(modalSlideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    }
  }, [focusedField, fieldFocusAnim, modalSlideAnim]);

  const buildTravelpayoutsURL = () => {
    if (!from || !to || !date) {
      Alert.alert(
        isRTL ? 'معلومات ناقصة' : 'Missing Information',
        isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields'
      );
      return null;
    }

    const userLang = 'ar';
    
    console.log('🌍 User Language:', userLang);
    console.log('🌍 isRTL:', isRTL);
    console.log('💰 Currency:', currency);

    // Format dates as YYYY-MM-DD for query parameters
    const formatDateForQuery = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const departDate = formatDateForQuery(date);
    const returnDateParam = returnDate ? formatDateForQuery(returnDate) : '';

    // Build query parameters for GOAI integration
    const params = new URLSearchParams();
    params.set('origin', from.code);
    params.set('destination', to.code);
    params.set('departDate', departDate);
    if (returnDateParam) {
      params.set('returnDate', returnDateParam);
    }
    params.set('adults', passengers.adults.toString());
    params.set('children', passengers.children.toString());
    params.set('infants', passengers.infants.toString());
    params.set('cabin', 'economy');
    params.set('language', userLang);
    params.set('currency', currency);

    // Build the complete URL with query parameters for flights.goaiapp.com
    const baseUrl = 'https://flights.goaiapp.com';
    const searchUrl = `${baseUrl}?${params.toString()}`;
    
    console.log('🔗 Opening GOAI Flight Search:', searchUrl);
    console.log('📋 URL Parameters:');
    console.log('  - Origin:', from.code);
    console.log('  - Destination:', to.code);
    console.log('  - Depart Date:', departDate);
    console.log('  - Return Date:', returnDateParam || 'N/A');
    console.log('  - Passengers:', `${passengers.adults}A ${passengers.children}C ${passengers.infants}I`);
    console.log('  - Language:', userLang);
    console.log('  - Currency:', currency);
    
    return searchUrl;
  };

  const handleSearch = async () => {
    // Haptic feedback
    if (isNative) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Button animation
    Animated.sequence([
      Animated.timing(searchButtonScale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(searchButtonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    
    // Validate required fields
    if (!from || !to || !date) {
      Alert.alert(
        isRTL ? 'معلومات ناقصة' : 'Missing Information',
        isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields'
      );
      return;
    }
    
    // Format date helper
    const formatDateToString = (d: Date | null) => {
      if (!d) return '';
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    // Read all form values
    const origin = from.code;
    const destination = to.code;
    const departDate = formatDateToString(date);
    const returnDateFormatted = formatDateToString(returnDate);
    const adults = passengers.adults;
    const children = passengers.children;
    const infants = passengers.infants;
    const cabin = 'economy';
    const language = 'ar'; // Force Arabic language only
    const currencyCode = currency || 'USD';
    
    // Navigate to WebView screen with individual parameters
    router.push({
      pathname: '/flights-results',
      params: {
        origin,
        destination,
        date: departDate,
        returnDate: returnDateFormatted || '',
        adults: adults.toString(),
        locale: language,
        currency: currencyCode
      }
    });
  };

  const selectFromAirport = (airport: Airport) => {
    if (isNative) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setFrom(airport);
    setFromQuery('');
    setFocusedField(null);
  };

  const requestLocationPermissionWithExplanation = async () => {
    if (Platform.OS === 'web') {
      return 'geolocation' in navigator;
    }
    
    try {
      const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
      
      if (existingStatus === 'granted') {
        return true;
      }
      
      if (existingStatus === 'undetermined') {
        setShowLocationPermissionModal(true);
        return false;
      }
      
      if (existingStatus === 'denied') {
        Alert.alert(
          isRTL ? 'السماح بالوصول للموقع' : 'Allow Location Access',
          isRTL
            ? 'لتحديد أقرب مطار تلقائياً، امنح التطبيق إذن الوصول للموقع من الإعدادات'
            : 'To automatically find the nearest airport, allow location access in Settings',
          [
            {
              text: isRTL ? 'الإعدادات' : 'Settings',
              onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.openSettings();
                }
              },
            },
            {
              text: isRTL ? 'إلغاء' : 'Cancel',
              style: 'cancel',
            },
          ]
        );
        return false;
      }
      
      return false;
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  };

  const handleUseMyLocation = async () => {
    if (isNative) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
    
    if (existingStatus === 'undetermined') {
      setShowLocationPermissionModal(true);
      return;
    }

    setIsLoadingLocation(true);

    try {
      if (Platform.OS === 'web') {
        if (!('geolocation' in navigator)) {
          Alert.alert(
            isRTL ? 'غير مدعوم' : 'Not Supported',
            isRTL
              ? 'متصفحك لا يدعم خدمات الموقع'
              : 'Your browser does not support geolocation',
          );
          setIsLoadingLocation(false);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            const nearestAirport = findNearestAirport(
              position.coords.latitude,
              position.coords.longitude
            );

            if (nearestAirport) {
              setFrom(nearestAirport);
              console.log(`✈️ Found nearest airport: ${nearestAirport.city} (${nearestAirport.code})`);
            } else {
              Alert.alert(
                isRTL ? 'لم يتم العثور على مطارات' : 'No Airports Found',
                isRTL
                  ? 'لم نتمكن من العثور على مطار قريب من موقعك'
                  : 'We could not find an airport near your location',
              );
            }
            setIsLoadingLocation(false);
          },
          (error) => {
            console.error('Error getting location:', error);
            Alert.alert(
              isRTL ? 'خطأ' : 'Error',
              isRTL
                ? 'تعذر الحصول على موقعك. يرجى المحاولة مرة أخرى'
                : 'Could not get your location. Please try again',
            );
            setIsLoadingLocation(false);
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
        return;
      }

      const hasPermission = await requestLocationPermissionWithExplanation();
      
      if (!hasPermission) {
        return;
      }

      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          isRTL ? 'خدمات الموقع متوقفة' : 'Location Services Disabled',
          isRTL
            ? 'يرجى تفعيل خدمات الموقع من الإعدادات ثم المحاولة مرة أخرى'
            : 'Please enable location services in Settings and try again',
        );
        return;
      }

      const location = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Location timeout')), 10000)
        ),
      ]);

      const nearestAirport = findNearestAirport(
        location.coords.latitude,
        location.coords.longitude
      );

      if (nearestAirport) {
        setFrom(nearestAirport);
        if (isNative) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } else {
        Alert.alert(
          isRTL ? 'لم يتم العثور على مطارات' : 'No Airports Found',
          isRTL
            ? 'لم نتمكن من العثور على مطار قريب من موقعك'
            : 'We could not find an airport near your location',
        );
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(
        isRTL ? 'خطأ' : 'Error',
        isRTL
          ? 'تعذر الحصول على موقعك. يرجى المحاولة مرة أخرى'
          : 'Could not get your location. Please try again',
      );
    } finally {
      setIsLoadingLocation(false);
    }
  };



  const selectToAirport = (airport: Airport) => {
    if (isNative) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTo(airport);
    setToQuery('');
    setFocusedField(null);
  };

  const swapAirports = () => {
    if (isNative) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Animated.sequence([
      Animated.timing(swapRotation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(swapRotation, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();
    
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  const popularDestinations = [
    { 
      code: 'DXB', 
      name: t.dubai || 'Dubai',
    },
    { 
      code: 'DEL', 
      name: t.delhi || 'Delhi',
    },
    { 
      code: 'CAI', 
      name: t.cairo || 'Cairo',
    },
    { 
      code: 'IST', 
      name: t.istanbul || 'Istanbul',
    },
    { 
      code: 'LHR', 
      name: t.london || 'London',
    },
    { 
      code: 'PAR', 
      name: t.paris || 'Paris',
    },
  ];

  const modalTranslateY = modalSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1000, 0],
  });

  const modalBackdropOpacity = modalSlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // Debug: Check suggestions data
  const currentSuggestions = focusedField === 'from' ? fromSuggestions : toSuggestions;
  const currentSelectFunction = focusedField === 'from' ? selectFromAirport : selectToAirport;
  
  // Ensure we always have suggestions to show
  React.useEffect(() => {
    console.log('📍 Debug Suggestions:', {
      focusedField,
      fromSuggestionsCount: fromSuggestions.length,
      toSuggestionsCount: toSuggestions.length,
      currentSuggestionsCount: currentSuggestions.length,
      firstSuggestion: currentSuggestions[0]
    });
  }, [focusedField, fromSuggestions.length, toSuggestions.length]);

  // Check if all required fields are filled
  const hasAllRequiredFields = !!(from && to && date);
  
  // Add debug logging
  console.log('🔍 Button state check:', {
    from: from?.code,
    to: to?.code,
    date: date,
    tripType: tripType,
    returnDate: returnDate,
    hasAllRequiredFields: hasAllRequiredFields
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + spacing.md }]}>
      <View style={styles.content}>
        {/* Header Section - RTL */}
        <View style={[styles.headerSection, isRTL && styles.headerSectionRTL]}>
          <Text style={[styles.logo, { color: colors.primary }]}>GOAI</Text>
          <Text
            style={[
              styles.greeting,
              isRTL && styles.greetingRTL,
              { color: colors.text }
            ]}
          >
            {t.greeting || 'Where to?'}
          </Text>
        </View>

        <View style={[styles.searchCard, { backgroundColor: colors.card }]}>
          {/* Trip Type Tabs - RTL */}
          <View style={[styles.tripTypeContainer, isRTL && styles.tripTypeContainerRTL]}>
            <TouchableOpacity
              style={[
                styles.tripTypeButton,
                tripType === 'round-trip' && { backgroundColor: colors.primary },
                tripType !== 'round-trip' && { backgroundColor: colors.secondaryBackground },
              ]}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setTripType('round-trip');
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tripTypeText,
                  { color: tripType === 'round-trip' ? '#FFFFFF' : colors.text },
                ]}
              >
                {t.roundTrip}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tripTypeButton,
                tripType === 'one-way' && { backgroundColor: colors.primary },
                tripType !== 'one-way' && { backgroundColor: colors.secondaryBackground },
              ]}
              onPress={() => {
                if (Platform.OS !== 'web') {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setTripType('one-way');
                setReturnDate(null);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tripTypeText,
                  { color: tripType === 'one-way' ? '#FFFFFF' : colors.text },
                ]}
              >
                {t.oneWay}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Location Fields Section */}
          <View style={styles.locationSection}>
            <View style={styles.airportFieldsContainer}>
              {/* From Label */}
              <View style={styles.locationHeader}>
                <Text
                  style={[
                    styles.locationHeaderText,
                    { color: colors.secondaryText }
                  ]}
                >
                  {t.from}
                </Text>
              </View>

              <View style={[styles.mergedFieldsContainer, { backgroundColor: colors.secondaryBackground }]}>
                {/* From Field - RTL */}
                <TouchableOpacity
                  style={[
                    styles.inputWrapper,
                    from && styles.inputWrapperFilled,
                  ]}
                  onPress={() => setFocusedField('from')}
                  activeOpacity={0.7}
                >
                  <View style={styles.inputContent}>
                    <Text
                      style={[
                        styles.inputText,
                        { color: from ? colors.text : colors.placeholder }
                      ]}
                    >
                      {from ? `${isRTL && from.cityAr ? from.cityAr : from.city} (${from.code})` : t.selectDeparture}
                    </Text>
                  </View>
                  <MapPin size={18} color={colors.secondaryText} />
                  <View style={styles.inputActions}>
                    <TouchableOpacity
                      onPress={handleUseMyLocation}
                      disabled={isLoadingLocation}
                      activeOpacity={0.7}
                      style={styles.locationIconButton}
                    >
                      {isLoadingLocation ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Locate size={18} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={swapAirports}
                      activeOpacity={0.7}
                      style={styles.embeddedSwapButton}
                    >
                      <Animated.View
                        style={[
                          styles.embeddedSwapButtonInner,
                          { 
                            backgroundColor: colors.secondaryBackground,
                          },
                          {
                            transform: [{
                              rotate: swapRotation.interpolate({
                                inputRange: [0, 1],
                                outputRange: ['0deg', '180deg'],
                              }),
                            }],
                          },
                        ]}
                      >
                        <ArrowUpDown size={16} color={colors.primary} strokeWidth={2} />
                      </Animated.View>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>

                <View style={[styles.fieldSeparator, { backgroundColor: colors.separator }]} />

                {/* To Label */}
                <View style={[styles.locationHeaderInline, { backgroundColor: colors.secondaryBackground }]}>
                  <Text
                    style={[
                      styles.locationHeaderText,
                      { color: colors.secondaryText }
                    ]}
                  >
                    {t.to}
                  </Text>
                </View>

                {/* To Field - RTL */}
                <TouchableOpacity
                  style={[
                    styles.inputWrapper,
                    to && styles.inputWrapperFilled,
                  ]}
                  onPress={() => setFocusedField('to')}
                  activeOpacity={0.7}
                >
                  <View style={styles.inputContent}>
                    <Text
                      style={[
                        styles.inputText,
                        { color: to ? colors.text : colors.placeholder }
                      ]}
                    >
                      {to ? `${isRTL && to.cityAr ? to.cityAr : to.city} (${to.code})` : t.selectDestination}
                    </Text>
                  </View>
                  <MapPin size={18} color={colors.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Date Row - RTL */}
          <View style={[styles.row, isRTL && styles.rowRTL]}>
            <View style={styles.halfWidth}>
              <DatePicker
                value={date}
                onSelect={(selectedDate) => {
                  setDate(selectedDate);
                  if (returnDate && selectedDate > returnDate) {
                    setReturnDate(null);
                  }
                }}
                label={t.departure}
                placeholder={t.selectDate}
                accessibilityLabel={t.departure}
              />
            </View>
            <View style={styles.halfWidth}>
              <DatePicker
                value={returnDate}
                onSelect={setReturnDate}
                label={t.return}
                placeholder={t.selectDate}
                minimumDate={date || new Date()}
                accessibilityLabel={t.return}
                disabled={tripType === 'one-way'}
              />
            </View>
          </View>

          <PassengerPicker
            value={passengers}
            onSelect={setPassengers}
            label={t.passengers}
            accessibilityLabel={t.passengers}
          />

          <Animated.View style={{ transform: [{ scale: searchButtonScale }] }}>
            <TouchableOpacity
              style={[
                styles.searchButton,
                { backgroundColor: hasAllRequiredFields ? colors.primary : colors.separator },
              ]}
              onPress={handleSearch}
              activeOpacity={0.85}
              disabled={!hasAllRequiredFields}
              accessibilityRole="button"
              accessibilityLabel={t.findFlights}
            >
              <Text 
                style={[
                  styles.searchButtonText, 
                  { color: hasAllRequiredFields ? '#FFFFFF' : colors.tertiaryText }
                ]}
              >
                {t.findFlights}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={[styles.affiliateText, { color: colors.secondaryText }]}>
            {t.affiliateDisclosure}
          </Text>
        </View>

        {/* Popular Destinations Footer - RTL */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              {
                color: colors.text,
                textAlign: 'right',
                writingDirection: 'rtl',
              },
            ]}
          >
            {t.popularDestinations} :
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.destinationsScroll,
              { flexDirection: 'row-reverse' }
            ]}
          >
            {popularDestinations.slice(0, 6).map((dest) => (
              <TouchableOpacity
                key={dest.code}
                style={[
                  styles.destinationCard,
                ]}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setTo({
                    code: dest.code,
                    name: dest.name,
                    city: dest.name,
                    country: '',
                  });
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.destinationText, { color: colors.secondaryText, writingDirection: 'rtl', textAlign: 'center' }]}>
                  {dest.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      <Modal
        visible={focusedField !== null}
        transparent
        animationType="none"
        onRequestClose={() => setFocusedField(null)}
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
              onPress={() => setFocusedField(null)}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                paddingBottom: Math.max(insets.bottom, spacing.lg),
                transform: [{ translateY: modalTranslateY }],
              },
              shadows.xl,
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHandleBar} />
              <View style={[styles.modalTitleRow, isRTL && styles.rtlRow]}>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {focusedField === 'from' ? t.from : t.to}
                </Text>
                <TouchableOpacity
                  onPress={() => setFocusedField(null)}
                  style={[styles.modalCloseButton, { backgroundColor: colors.secondaryBackground }]}
                  activeOpacity={0.7}
                >
                  <X size={20} color={colors.text} />
                </TouchableOpacity>
              </View>
              <View style={[styles.searchInputContainer, { backgroundColor: colors.secondaryBackground }]}>
                <Search size={20} color={colors.secondaryText} style={styles.searchIcon} />
                <TextInput
                  style={[styles.modalSearchInput, { color: colors.text }]}
                  placeholder={isRTL ? 'ابحث عن مطار...' : 'Search airports...'}
                  placeholderTextColor={colors.placeholder}
                  value={focusedField === 'from' ? fromQuery : toQuery}
                  onChangeText={(text) => {
                    console.log('🔍 Search input changed:', text);
                    if (focusedField === 'from') {
                      setFromQuery(text);
                    } else {
                      setToQuery(text);
                    }
                  }}
                  autoFocus
                  autoCapitalize="none"
                  autoCorrect={false}
                  textAlign={isRTL ? 'right' : 'left'}
                  returnKeyType="search"
                />
                {((focusedField === 'from' ? fromQuery : toQuery).length > 0) && (
                  <TouchableOpacity
                    onPress={() => {
                      if (focusedField === 'from') {
                        setFromQuery('');
                      } else {
                        setToQuery('');
                      }
                    }}
                    style={styles.clearInputButton}
                    activeOpacity={0.7}
                  >
                    <X size={18} color={colors.secondaryText} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <ScrollView
              style={styles.suggestionsList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 16 }}
            >
              {/* Popular Destinations Header - Only show when not searching */}
              {(focusedField === 'from' ? fromQuery : toQuery).length === 0 && (
                <View style={styles.suggestionsHeader}>
                  <Text style={[styles.suggestionsHeaderText, { color: colors.secondaryText }]}>
                    {isRTL ? 'وجهات شائعة' : 'Popular Destinations'}
                  </Text>
                </View>
              )}

              {currentSuggestions.length > 0 ? (
                currentSuggestions.map((airport, index) => (
                  <TouchableOpacity
                    key={airport.code}
                    style={[
                      styles.minimalistSuggestionItem,
                      { 
                        backgroundColor: colors.card,
                        borderColor: colors.separator,
                      },
                    ]}
                    onPress={() => currentSelectFunction(airport)}
                    activeOpacity={0.95}
                  >
                    <View style={styles.minimalistLeft}>
                      <View style={[styles.minimalistCodeBadge, { backgroundColor: colors.primary + '10' }]}>
                        <Text style={[styles.minimalistCode, { color: colors.primary }]}>
                          {airport.code}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={[styles.minimalistCenter, isRTL && styles.minimalistCenterRTL]}>
                      <Text style={[
                        styles.minimalistCity, 
                        { 
                          color: colors.text,
                          textAlign: isRTL ? 'right' : 'left',
                          writingDirection: isRTL ? 'rtl' : 'ltr'
                        }
                      ]}>
                        {isRTL && airport.cityAr ? airport.cityAr : airport.city}
                      </Text>
                      <Text style={[
                        styles.minimalistAirport, 
                        { 
                          color: colors.placeholder,
                          textAlign: isRTL ? 'right' : 'left',
                          writingDirection: isRTL ? 'rtl' : 'ltr'
                        }
                      ]} numberOfLines={1}>
                        {isRTL && airport.nameAr ? airport.nameAr : airport.name}
                      </Text>
                    </View>

                    <View style={styles.minimalistRight}>
                      <View style={[styles.minimalistIconCircle, { backgroundColor: colors.secondaryBackground }]}>
                        <Plane size={16} color={colors.secondaryText} />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyStateContainer}>
                  <Plane size={48} color={colors.secondaryText} opacity={0.3} />
                  <Text style={[styles.emptyStateText, { color: colors.secondaryText }]}>
                    {isRTL ? 'لا توجد نتائج' : 'No results found'}
                  </Text>
                  <Text style={[styles.emptyStateSubtext, { color: colors.placeholder }]}>
                    {isRTL ? 'جرب البحث بشكل مختلف' : 'Try searching differently'}
                  </Text>
                </View>
              )}

              {/* Quick Tips - Only show when not searching */}
              {(focusedField === 'from' ? fromQuery : toQuery).length === 0 && (
                <View style={styles.quickTip}>
                  <Sparkles size={14} color={colors.primary} />
                  <Text style={[styles.quickTipText, { color: colors.secondaryText }]}>
                    {isRTL ? 'نصيحة: اختر المطار الأقرب لك للحصول على أفضل الأسعار' : 'Tip: Choose the nearest airport for best prices'}
                  </Text>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>



      {/* Location Permission Modal */}
      <Modal
        visible={showLocationPermissionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLocationPermissionModal(false)}
        statusBarTranslucent
      >
        <View style={styles.permissionModalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowLocationPermissionModal(false)}
          />
          <View style={[styles.permissionModalContent, { backgroundColor: colors.background }, shadows.xl]}>
            <View style={styles.permissionIconContainer}>
              <View style={[styles.permissionIconCircle, { backgroundColor: colors.primary + '15' }]}>
                <Navigation size={48} color={colors.primary} strokeWidth={2} />
              </View>
            </View>
            
            <Text style={[styles.permissionTitle, { color: colors.text }]}>
              السماح بالوصول للموقع
            </Text>
            
            <Text style={[styles.permissionDescription, { color: colors.secondaryText }]}>
              سنستخدم موقعك لتحديد أقرب مطار إليك تلقائياً، مما يوفر عليك الوقت ويساعدك في العثور على أفضل الأسعار
            </Text>
            
            <View style={styles.permissionBenefits}>
              <View style={styles.permissionBenefit}>
                <View style={[styles.permissionBenefitIcon, { backgroundColor: colors.primary + '10' }]}>
                  <MapPin size={20} color={colors.primary} />
                </View>
                <Text style={[styles.permissionBenefitText, { color: colors.text }]}>
                  تحديد أقرب مطار تلقائياً
                </Text>
              </View>
              <View style={styles.permissionBenefit}>
                <View style={[styles.permissionBenefitIcon, { backgroundColor: colors.primary + '10' }]}>
                  <Sparkles size={20} color={colors.primary} />
                </View>
                <Text style={[styles.permissionBenefitText, { color: colors.text }]}>
                  توفير الوقت والجهد
                </Text>
              </View>
            </View>
            
            <View style={styles.permissionActions}>
              <TouchableOpacity
                style={[styles.permissionPrimaryButton, { backgroundColor: colors.primary }]}
                onPress={async () => {
                  setShowLocationPermissionModal(false);
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                  setIsLoadingLocation(true);
                  
                  try {
                    const { status } = await Location.requestForegroundPermissionsAsync();
                    
                    if (status !== 'granted') {
                      return;
                    }

                    const servicesEnabled = await Location.hasServicesEnabledAsync();

                    if (!servicesEnabled) {
                      Alert.alert(
                        isRTL ? 'خدمات الموقع متوقفة' : 'Location Services Disabled',
                        isRTL
                          ? 'يرجى تفعيل خدمات الموقع من الإعدادات ثم المحاولة مرة أخرى'
                          : 'Please enable location services in Settings and try again',
                      );
                      return;
                    }

                    const location = await Promise.race([
                      Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                      }),
                      new Promise<never>((_, reject) =>
                        setTimeout(() => reject(new Error('Location timeout')), 10000)
                      ),
                    ]);
                    
                    const nearestAirport = findNearestAirport(
                      location.coords.latitude,
                      location.coords.longitude
                    );
                    
                    if (nearestAirport) {
                      setFrom(nearestAirport);
                      if (isNative) {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      }
                    } else {
                      Alert.alert(
                        'لم يتم العثور على مطارات',
                        'لم نتمكن من العثور على مطار قريب من موقعك'
                      );
                    }
                  } catch (error) {
                    console.error('Error getting location:', error);
                  } finally {
                    setIsLoadingLocation(false);
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.permissionPrimaryButtonText}>
                  السماح بالموقع
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.permissionSecondaryButton, { backgroundColor: colors.secondaryBackground }]}
                onPress={() => {
                  setShowLocationPermissionModal(false);
                  setFocusedField('from');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.permissionSecondaryButtonText, { color: colors.text }]}>
                  اختيار المطار يدوياً
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Professional Flight Search Results */}
      {showWebView && webViewSearchParams && (
        <Modal
          animationType="slide"
          presentationStyle="fullScreen"
          visible={showWebView}
          onRequestClose={() => {
            console.log('🔙 Modal close requested');
            setShowWebView(false);
            setWebViewSearchParams(null);
          }}
        >
          <LuxuryFlightTransition
            url={`file:///travelpayouts?origin_iata=${webViewSearchParams.origin}&destination_iata=${webViewSearchParams.destination}&depart_date=${webViewSearchParams.departDate.replace(/-/g, '')}&return_date=${webViewSearchParams.returnDate?.replace(/-/g, '') || ''}&adults=${webViewSearchParams.adults}&children=${webViewSearchParams.children}&infants=${webViewSearchParams.infants}&trip_class=${webViewSearchParams.cabinClass}&lang=${user?.language || 'ar'}&currency=${currency || 'SAR'}`}
            onClose={() => {
              console.log('🔙 Closing WebView');
              setShowWebView(false);
              setWebViewSearchParams(null);
            }}
          />
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  logo: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -1,
    marginBottom: spacing.sm,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  greeting: {
    ...typography.title1,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  subgreeting: {
    ...typography.body,
    opacity: 0.8,
  },
  searchCard: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  progressBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  locationSection: {
    marginBottom: spacing.sm,
  },
  airportFieldsContainer: {
    position: 'relative',
  },
  mergedFieldsContainer: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  inputActions: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  locationIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationIconButtonRTL: {
    marginRight: spacing.xs,
  },
  embeddedSwapButton: {
    marginRight: spacing.xs,
  },
  embeddedSwapButtonRTL: {
    marginLeft: spacing.xs,
    marginRight: 0,
  },
  embeddedSwapButtonInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldSeparator: {
    height: 1,
    marginHorizontal: spacing.md,
  },
  locationHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
    textAlign: 'right',
  },
  locationHeaderInline: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    textAlign: 'right',
  },
  locationHeaderText: {
    ...typography.caption1,
    fontWeight: '700' as const,
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  locationButtonText: {
    ...typography.caption1,
    color: '#FFFFFF',
    fontWeight: '700' as const,
  },
  inputWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
    gap: spacing.sm,
  },
  inputWrapperFilled: {
    backgroundColor: 'transparent',
  },
  inputIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContent: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  inputText: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '400' as const,
    textAlign: 'right',
    writingDirection: 'rtl',
    width: '100%',
  },
  inputTextFilled: {
    fontWeight: '600' as const,
  },
  swapButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: -spacing.sm,
    zIndex: 10,
  },
  swapButtonGoogle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    marginHorizontal: spacing.sm,
    overflow: 'hidden',
  },
  swapButtonInner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTypeContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tripTypeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: 44,
  },
  tripTypeText: {
    ...typography.footnote,
    fontSize: 15,
    fontWeight: '600' as const,
    letterSpacing: -0.08,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  halfWidth: {
    flex: 1,
  },
  fullWidthRow: {
    marginBottom: spacing.sm,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    minHeight: 52,
  },
  searchButtonText: {
    ...typography.headline,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  affiliateDisclosure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  affiliateText: {
    ...typography.caption2,
    lineHeight: 14,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    marginBottom: spacing.sm,
    letterSpacing: -0.2,
  },
  destinationsScroll: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  destinationCard: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
  },
  destinationText: {
    fontSize: 14,
    fontWeight: '400' as const,
    letterSpacing: 0,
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
    maxHeight: '85%',
    minHeight: 500,
    flex: 1,
  },
  modalHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  modalHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#C6C6C8',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  modalTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.title2,
    fontWeight: '700' as const,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    minHeight: 52,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  modalSearchInput: {
    ...typography.body,
    fontSize: 17,
    flex: 1,
    paddingVertical: spacing.md,
  },
  clearInputButton: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  suggestionsList: {
    flex: 1,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 76,
  },
  suggestionIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionCode: {
    ...typography.body,
    fontSize: 16,
    fontWeight: '800' as const,
    letterSpacing: 0.5,
  },
  suggestionInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  suggestionCity: {
    ...typography.body,
    fontSize: 17,
    fontWeight: '600' as const,
  },
  suggestionAirport: {
    ...typography.footnote,
  },
  // Minimalist Suggestions Styles
  suggestionsHeader: {
    paddingHorizontal: 8,
    paddingTop: 16,
    paddingBottom: 12,
  },
  suggestionsHeaderText: {
    fontSize: 13,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
  minimalistSuggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  minimalistLeft: {
    marginRight: 12,
  },
  minimalistCodeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  minimalistCode: {
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  minimalistCenter: {
    flex: 1,
    gap: 2,
  },
  minimalistCenterRTL: {
    alignItems: 'flex-end',
  },
  minimalistCity: {
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  minimalistAirport: {
    fontSize: 13,
    fontWeight: '400' as const,
  },
  minimalistRight: {
    marginLeft: 12,
  },
  minimalistIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  quickTipText: {
    fontSize: 12,
    fontWeight: '500' as const,
    flex: 1,
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl * 2,
    gap: spacing.md,
  },
  emptyStateText: {
    ...typography.body,
    fontWeight: '600' as const,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    ...typography.footnote,
    textAlign: 'center',
  },
  permissionModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  permissionModalContent: {
    borderRadius: radius.xxl,
    padding: spacing.xxl,
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
  },
  permissionIconContainer: {
    marginBottom: spacing.lg,
  },
  permissionIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTitle: {
    ...typography.title1,
    fontWeight: '700' as const,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  permissionDescription: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  permissionBenefits: {
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  permissionBenefit: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  permissionBenefitIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionBenefitText: {
    ...typography.body,
    flex: 1,
    textAlign: 'right',
    fontWeight: '500' as const,
  },
  permissionActions: {
    width: '100%',
    gap: spacing.md,
  },
  permissionPrimaryButton: {
    paddingVertical: spacing.md + 2,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  permissionPrimaryButtonText: {
    ...typography.headline,
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  permissionSecondaryButton: {
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  permissionSecondaryButtonText: {
    ...typography.body,
    fontWeight: '600' as const,
  },
  searchLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchLoadingCard: {
    padding: spacing.xl * 1.5,
    borderRadius: radius.xxl,
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.lg,
    minWidth: 280,
  },
  searchLoadingText: {
    fontSize: 18,
    fontWeight: '600' as const,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  searchLoadingSubtext: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
  },
  // RTL Styles
  headerSectionRTL: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingRTL: {
    writingDirection: 'rtl',
    textAlign: 'right',
    flexShrink: 1,
  },
  tripTypeContainerRTL: {
    flexDirection: 'row-reverse',
  },
  locationHeaderRTL: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
  },
  locationHeaderInlineRTL: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
  },
  locationHeaderTextRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  inputWrapperRTL: {
    flexDirection: 'row-reverse',
  },
  inputContentRTL: {
    flex: 1,
    alignItems: 'flex-end',
  },
  inputTextRTL: {
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  inputActionsRTL: {
    flexDirection: 'row-reverse',
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
});
