import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { Booking, SearchParams } from '@/types/booking';

const BOOKINGS_STORAGE_KEY = '@goai:bookings';
const CURRENCY_STORAGE_KEY = '@goai:currency';

type BookingContextType = {
  bookings: Booking[];
  searchParams: SearchParams | null;
  setSearchParams: Dispatch<SetStateAction<SearchParams | null>>;
  currency: string;
  setCurrency: (currency: string) => Promise<void>;
  addBooking: (booking: Booking) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  deleteBooking: (bookingId: string) => Promise<void>;
  isLoading: boolean;
};

const defaultValue: BookingContextType = {
  bookings: [],
  searchParams: null,
  currency: 'SAR',
  setCurrency: async () => {},
  setSearchParams: () => {},
  addBooking: async () => {},
  cancelBooking: async () => {},
  deleteBooking: async () => {},
  isLoading: true,
};

export const [BookingProvider, useBookings] = createContextHook(() => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [currency, setCurrency] = useState<string>('SAR');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBookings();
    loadCurrency();
  }, []);

  const loadBookings = async () => {
    try {
      const stored = await AsyncStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (stored) {
        setBookings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCurrency = async () => {
    try {
      const stored = await AsyncStorage.getItem(CURRENCY_STORAGE_KEY);
      if (stored) {
        console.log('💰 Loaded currency from storage:', stored);
        setCurrency(stored);
      } else {
        console.log('💰 No stored currency, using default: SAR');
      }
    } catch (error) {
      console.error('Failed to load currency:', error);
    }
  };

  const updateCurrency = useCallback(async (newCurrency: string) => {
    try {
      console.log('💰 Saving currency to storage:', newCurrency);
      await AsyncStorage.setItem(CURRENCY_STORAGE_KEY, newCurrency);
      setCurrency(newCurrency);
    } catch (error) {
      console.error('Failed to save currency:', error);
    }
  }, []);

  const saveBookings = async (newBookings: Booking[]) => {
    try {
      await AsyncStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(newBookings));
      setBookings(newBookings);
    } catch (error) {
      console.error('Failed to save bookings:', error);
    }
  };

  const addBooking = useCallback(async (booking: Booking) => {
    const updatedBookings = [...bookings, booking];
    await saveBookings(updatedBookings);
  }, [bookings]);

  const cancelBooking = useCallback(async (bookingId: string) => {
    const updatedBookings = bookings.map((booking) =>
      booking.id === bookingId
        ? { ...booking, status: 'cancelled' as const }
        : booking
    );
    await saveBookings(updatedBookings);
  }, [bookings]);

  const deleteBooking = useCallback(async (bookingId: string) => {
    const updatedBookings = bookings.filter((booking) => booking.id !== bookingId);
    await saveBookings(updatedBookings);
  }, [bookings]);

  return useMemo(() => ({
    bookings,
    searchParams,
    setSearchParams,
    currency,
    setCurrency: updateCurrency,
    addBooking,
    cancelBooking,
    deleteBooking,
    isLoading,
  }), [bookings, searchParams, currency, updateCurrency, addBooking, cancelBooking, deleteBooking, isLoading]);
}, defaultValue);
