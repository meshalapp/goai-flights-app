export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripClass?: 'economy' | 'business' | 'first';
  tripType?: 'one-way' | 'round-trip';
}

export interface FlightSummary {
  from: string;
  to: string;
  departure: string;
  arrival: string;
  airline: string;
  flightNumber: string;
  duration?: string;
}

export interface Booking {
  id: string;
  status: 'confirmed' | 'cancelled' | 'pending' | 'upcoming' | 'completed';
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  createdAt: string;
  flight?: FlightSummary;
  confirmationCode?: string;
}

export type WebViewMessageType =
  | 'WIDGET_LOADED'
  | 'FORM_FILLED'
  | 'SEARCH_STARTED'
  | 'RESULTS_READY'
  | 'RESULTS_ERROR'
  | 'LOADING_PROGRESS'
  | 'BOOKING_SELECTED'
  | 'BOOKING_COMPLETED'
  | 'REQUEST_REFRESH'
  | 'ANALYTICS_EVENT'
  | 'NAVIGATION'
  | 'ERROR'
  | 'PERFORMANCE_METRIC'
  | 'STATE_SYNC';

export interface BaseWebViewMessage<T = any> {
  type: WebViewMessageType;
  timestamp: number;
  messageId: string;
  payload?: T;
}

export interface WidgetLoadedMessage extends BaseWebViewMessage<{
  locale: string;
  currency: string;
  widgetVersion?: string;
}> {
  type: 'WIDGET_LOADED';
}

export interface FormFilledMessage extends BaseWebViewMessage<{
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  tripClass: string;
}> {
  type: 'FORM_FILLED';
}

export interface SearchStartedMessage extends BaseWebViewMessage<{
  searchId: string;
  searchParams: SearchParams;
}> {
  type: 'SEARCH_STARTED';
}

export interface ResultsReadyMessage extends BaseWebViewMessage<{
  resultsCount: number;
  searchDuration: number;
  locale: string;
  currency: string;
  cheapestPrice?: number;
  averagePrice?: number;
}> {
  type: 'RESULTS_READY';
}

export interface ResultsErrorMessage extends BaseWebViewMessage<{
  error: string;
  errorCode: string;
  errorDetails?: any;
  recoverable: boolean;
}> {
  type: 'RESULTS_ERROR';
}

export interface LoadingProgressMessage extends BaseWebViewMessage<{
  progress: number;
  phase: 'initializing' | 'loading' | 'searching' | 'rendering';
  message?: string;
}> {
  type: 'LOADING_PROGRESS';
}

export interface BookingSelectedMessage extends BaseWebViewMessage<{
  bookingId: string;
  price: number;
  currency: string;
  airline: string;
  flightNumber: string;
}> {
  type: 'BOOKING_SELECTED';
}

export interface BookingCompletedMessage extends BaseWebViewMessage<{
  bookingId: string;
  confirmationCode: string;
  totalPrice: number;
  currency: string;
}> {
  type: 'BOOKING_COMPLETED';
}

export interface AnalyticsEventMessage extends BaseWebViewMessage<{
  eventName: string;
  eventCategory: string;
  eventProperties: Record<string, any>;
}> {
  type: 'ANALYTICS_EVENT';
}

export interface NavigationMessage extends BaseWebViewMessage<{
  url: string;
  title: string;
  canGoBack: boolean;
  canGoForward: boolean;
}> {
  type: 'NAVIGATION';
}

export interface ErrorMessage extends BaseWebViewMessage<{
  error: string;
  errorType: 'network' | 'script' | 'http' | 'unknown';
  fatal: boolean;
  context?: any;
}> {
  type: 'ERROR';
}

export interface PerformanceMetricMessage extends BaseWebViewMessage<{
  metricName: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count';
}> {
  type: 'PERFORMANCE_METRIC';
}

export interface StateSyncMessage extends BaseWebViewMessage<{
  state: Record<string, any>;
}> {
  type: 'STATE_SYNC';
}

export type WebViewMessage =
  | WidgetLoadedMessage
  | FormFilledMessage
  | SearchStartedMessage
  | ResultsReadyMessage
  | ResultsErrorMessage
  | LoadingProgressMessage
  | BookingSelectedMessage
  | BookingCompletedMessage
  | AnalyticsEventMessage
  | NavigationMessage
  | ErrorMessage
  | PerformanceMetricMessage
  | StateSyncMessage;

export interface TravelpayoutsConfig {
  locale: string;
  currency: string;
  theme: 'light' | 'dark';
  originIata: string;
  destinationIata: string;
  departDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  tripClass: 'economy' | 'business' | 'first';
}

export interface WebViewBridgeConfig {
  onWidgetLoaded?: (data: WidgetLoadedMessage['payload']) => void;
  onFormFilled?: (data: FormFilledMessage['payload']) => void;
  onSearchStarted?: (data: SearchStartedMessage['payload']) => void;
  onResultsReady?: (data: ResultsReadyMessage['payload']) => void;
  onResultsError?: (data: ResultsErrorMessage['payload']) => void;
  onLoadingProgress?: (data: LoadingProgressMessage['payload']) => void;
  onBookingSelected?: (data: BookingSelectedMessage['payload']) => void;
  onBookingCompleted?: (data: BookingCompletedMessage['payload']) => void;
  onAnalyticsEvent?: (data: AnalyticsEventMessage['payload']) => void;
  onNavigation?: (data: NavigationMessage['payload']) => void;
  onError?: (data: ErrorMessage['payload']) => void;
  onPerformanceMetric?: (data: PerformanceMetricMessage['payload']) => void;
  onStateSync?: (data: StateSyncMessage['payload']) => void;
}
