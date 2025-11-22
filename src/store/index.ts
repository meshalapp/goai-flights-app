/**
 * Advanced State Management with Redux Toolkit
 * Based on: "Redux Essentials" - Mark Erikson (Redux Maintainer)
 * Pattern: Flux Architecture + Redux Toolkit best practices
 * Source: https://redux.js.org/style-guide/style-guide
 */

import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { MMKV } from 'react-native-mmkv';

// MMKV for high-performance storage (50x faster than AsyncStorage)
// Source: https://github.com/mrousavy/react-native-mmkv
const storage = new MMKV();

/**
 * RTK Query - Data Fetching and Caching
 * Based on: SWR (stale-while-revalidate) strategy
 * Source: "SWR" - Vercel Team
 */
export const flightsApi = createApi({
  reducerPath: 'flightsApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'https://flights.goaiapp.com/api/',
    prepareHeaders: (headers) => {
      // Add auth token if exists
      const token = storage.getString('authToken');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Flight', 'Airport', 'Search'],
  endpoints: (builder) => ({
    searchFlights: builder.query({
      query: (params) => ({
        url: 'search',
        method: 'POST',
        body: params,
      }),
      // Optimistic updates pattern
      providesTags: ['Search'],
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
      // Transform response for optimal rendering
      transformResponse: (response: any) => {
        return response.flights.map((flight: any) => ({
          ...flight,
          id: flight.id || `${flight.airline}-${flight.flightNumber}`,
        }));
      },
    }),
    
    getAirports: builder.query({
      query: () => 'airports',
      providesTags: ['Airport'],
      // Cache airports for 24 hours (rarely changes)
      keepUnusedDataFor: 86400,
    }),
    
    // Mutation with optimistic updates
    bookFlight: builder.mutation({
      query: (booking) => ({
        url: 'bookings',
        method: 'POST',
        body: booking,
      }),
      // Optimistic update
      async onQueryStarted(booking, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          flightsApi.util.updateQueryData('searchFlights', undefined, (draft) => {
            const flight = draft.find((f: any) => f.id === booking.flightId);
            if (flight) {
              flight.availableSeats -= booking.passengers;
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: ['Search'],
    }),
  }),
});

/**
 * Application State Slices
 * Following Redux Toolkit best practices
 */

// User Slice - with Redux Persist pattern
interface UserState {
  profile: UserProfile | null;
  preferences: UserPreferences;
  searchHistory: SearchHistory[];
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface UserPreferences {
  language: string;
  currency: string;
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  defaultDepartureAirport?: string;
}

interface SearchHistory {
  id: string;
  from: string;
  to: string;
  date: string;
  timestamp: number;
}

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null,
    preferences: {
      language: 'en',
      currency: 'USD',
      theme: 'auto',
      notifications: true,
    },
    searchHistory: [],
  } as UserState,
  reducers: {
    setProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      // Persist to MMKV
      storage.set('userProfile', JSON.stringify(action.payload));
    },
    
    updatePreferences: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
      storage.set('userPreferences', JSON.stringify(state.preferences));
    },
    
    addToSearchHistory: (state, action: PayloadAction<Omit<SearchHistory, 'id' | 'timestamp'>>) => {
      const entry: SearchHistory = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now(),
      };
      
      // Keep only last 10 searches
      state.searchHistory = [entry, ...state.searchHistory].slice(0, 10);
      storage.set('searchHistory', JSON.stringify(state.searchHistory));
    },
    
    clearSearchHistory: (state) => {
      state.searchHistory = [];
      storage.delete('searchHistory');
    },
  },
});

// UI Slice - for managing UI state
interface UIState {
  isLoading: boolean;
  error: string | null;
  activeModal: string | null;
  toasts: Toast[];
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    isLoading: false,
    error: null,
    activeModal: null,
    toasts: [],
  } as UIState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    openModal: (state, action: PayloadAction<string>) => {
      state.activeModal = action.payload;
    },
    
    closeModal: (state) => {
      state.activeModal = null;
    },
    
    showToast: (state, action: PayloadAction<Omit<Toast, 'id'>>) => {
      const toast: Toast = {
        ...action.payload,
        id: Date.now().toString(),
        duration: action.payload.duration || 3000,
      };
      state.toasts.push(toast);
    },
    
    dismissToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
  },
});

// Search Slice - for managing search state
interface SearchState {
  from: string | null;
  to: string | null;
  departDate: string | null;
  returnDate: string | null;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  travelClass: 'economy' | 'business' | 'first';
  filters: SearchFilters;
}

interface SearchFilters {
  maxPrice?: number;
  airlines?: string[];
  stops?: 'nonstop' | '1stop' | '2plus';
  departureTime?: 'morning' | 'afternoon' | 'evening';
  duration?: number;
}

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    from: null,
    to: null,
    departDate: null,
    returnDate: null,
    passengers: {
      adults: 1,
      children: 0,
      infants: 0,
    },
    travelClass: 'economy',
    filters: {},
  } as SearchState,
  reducers: {
    setSearchParams: (state, action: PayloadAction<Partial<SearchState>>) => {
      return { ...state, ...action.payload };
    },
    
    resetSearch: () => searchSlice.getInitialState(),
    
    setFilters: (state, action: PayloadAction<SearchFilters>) => {
      state.filters = action.payload;
    },
    
    swapAirports: (state) => {
      [state.from, state.to] = [state.to, state.from];
    },
  },
});

/**
 * Redux Store Configuration
 * Following Redux Toolkit best practices
 */
export const store = configureStore({
  reducer: {
    [flightsApi.reducerPath]: flightsApi.reducer,
    user: userSlice.reducer,
    ui: uiSlice.reducer,
    search: searchSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these paths for serialization checks
        ignoredActions: ['persist/PERSIST'],
        ignoredPaths: ['register', 'rehydrate'],
      },
    }).concat(flightsApi.middleware),
  // Enable Redux DevTools in development
  devTools: __DEV__,
});

// Hydrate store from MMKV on app start
export const hydrateStore = () => {
  const userProfile = storage.getString('userProfile');
  const userPreferences = storage.getString('userPreferences');
  const searchHistory = storage.getString('searchHistory');
  
  if (userProfile) {
    store.dispatch(userSlice.actions.setProfile(JSON.parse(userProfile)));
  }
  
  if (userPreferences) {
    store.dispatch(userSlice.actions.updatePreferences(JSON.parse(userPreferences)));
  }
  
  if (searchHistory) {
    JSON.parse(searchHistory).forEach((entry: any) => {
      store.dispatch(userSlice.actions.addToSearchHistory(entry));
    });
  }
};

// Export actions
export const { setProfile, updatePreferences, addToSearchHistory, clearSearchHistory } = userSlice.actions;
export const { setLoading, setError, openModal, closeModal, showToast, dismissToast } = uiSlice.actions;
export const { setSearchParams, resetSearch, setFilters, swapAirports } = searchSlice.actions;

// Export API hooks
export const { 
  useSearchFlightsQuery, 
  useGetAirportsQuery, 
  useBookFlightMutation 
} = flightsApi;

// Type exports
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
