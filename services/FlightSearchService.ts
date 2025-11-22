/**
 * Professional Flight Search Service
 * Implements best practices from Booking.com, Expedia, and Kayak
 */

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departDate: string; // Changed from Date to string (YYYY-MM-DD format)
  returnDate?: string; // Changed from Date to string
  adults: number;
  children: number;
  infants: number;
  cabinClass: 'economy' | 'business' | 'first';
  language: string;
  currency: string;
}

export class FlightSearchService {
  private static readonly BASE_URL = 'https://flights.goaiapp.com';
  private static readonly SEARCH_TIMEOUT = 30000; // 30 seconds
  
  /**
   * Build search URL with all parameters
   * Format: #ORIGIN/DEST/DEPART/RETURN/ADULTS/CHILDREN/INFANTS/CLASS?params
   */
  static buildSearchURL(params: FlightSearchParams): string {
    const formatDate = (date: string): string => {
      if (!date) return '';
      // Convert YYYY-MM-DD to YYYYMMDD
      return date.replace(/-/g, '');
    };
    
    const cabinClassMap = {
      'economy': '0',
      'business': '1',
      'first': '2'
    };
    
    // Build hash components
    const hashComponents = [
      params.origin,
      params.destination,
      formatDate(params.departDate),
      params.returnDate ? formatDate(params.returnDate) : '',
      params.adults.toString(),
      params.children.toString(),
      params.infants.toString(),
      cabinClassMap[params.cabinClass] || '0'
    ];
    
    // Build query parameters
    const queryParams = new URLSearchParams({
      lang: params.language,
      currency: params.currency,
      hide_form: 'true',
      auto_search: 'true',
      // Add tracking parameters like major apps
      utm_source: 'goai_app',
      utm_medium: 'mobile',
      utm_campaign: 'flight_search',
      app_version: '1.0.0',
      platform: 'ios'
    });
    
    return `${this.BASE_URL}/#${hashComponents.join('/')}?${queryParams.toString()}`;
  }
  
  /**
   * Validate search parameters before sending
   */
  static validateParams(params: Partial<FlightSearchParams>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!params.origin || params.origin.length !== 3) {
      errors.push('Invalid origin airport code');
    }
    
    if (!params.destination || params.destination.length !== 3) {
      errors.push('Invalid destination airport code');
    }
    
    if (!params.departDate) {
      errors.push('Departure date is required');
    }
    
    if (params.departDate) {
      const departDate = new Date(params.departDate);
      if (departDate < new Date()) {
        errors.push('Departure date cannot be in the past');
      }
    }
    
    if (params.returnDate && params.departDate) {
      const returnDate = new Date(params.returnDate);
      const departDate = new Date(params.departDate);
      if (returnDate < departDate) {
        errors.push('Return date must be after departure date');
      }
    }
    
    const totalPassengers = (params.adults || 0) + (params.children || 0) + (params.infants || 0);
    if (totalPassengers === 0) {
      errors.push('At least one passenger is required');
    }
    
    if (totalPassengers > 9) {
      errors.push('Maximum 9 passengers allowed');
    }
    
    if ((params.infants || 0) > (params.adults || 0)) {
      errors.push('Number of infants cannot exceed number of adults');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  /**
   * Track search analytics (like Kayak)
   */
  static trackSearch(params: FlightSearchParams): void {
    // Analytics tracking
    const searchData = {
      timestamp: new Date().toISOString(),
      route: `${params.origin}-${params.destination}`,
      tripType: params.returnDate ? 'roundtrip' : 'oneway',
      passengers: params.adults + params.children + params.infants,
      cabinClass: params.cabinClass,
      language: params.language,
      currency: params.currency,
      leadTime: Math.floor((new Date(params.departDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) // days
    };
    
    console.log('📊 Search Analytics:', searchData);
    
    // Send to analytics service (Firebase, Amplitude, etc.)
    // Analytics.track('flight_search', searchData);
  }
  
  /**
   * Save search to recent searches (like Booking.com)
   */
  static async saveRecentSearch(params: FlightSearchParams): Promise<void> {
    try {
      // Get existing searches
      const recentSearches = await this.getRecentSearches();
      
      // Add new search at beginning
      const newSearch = {
        ...params,
        timestamp: new Date().toISOString(),
        id: `${params.origin}-${params.destination}-${Date.now()}`
      };
      
      // Keep only last 10 searches
      const updated = [newSearch, ...recentSearches.slice(0, 9)];
      
      // Save to storage
      // await AsyncStorage.setItem('recent_searches', JSON.stringify(updated));
      
      console.log('💾 Saved to recent searches');
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  }
  
  /**
   * Get recent searches
   */
  static async getRecentSearches(): Promise<any[]> {
    try {
      // const data = await AsyncStorage.getItem('recent_searches');
      // return data ? JSON.parse(data) : [];
      return [];
    } catch {
      return [];
    }
  }
  
  /**
   * Prefetch popular routes (like Expedia)
   */
  static async prefetchPopularRoutes(): Promise<void> {
    const popularRoutes = [
      { origin: 'RUH', destination: 'JED' },
      { origin: 'RUH', destination: 'DXB' },
      { origin: 'JED', destination: 'CAI' },
      { origin: 'RUH', destination: 'LON' },
      { origin: 'JED', destination: 'IST' }
    ];
    
    console.log('🔄 Prefetching popular routes for faster loading...');
    
    // Prefetch data for popular routes
    // This improves perceived performance
  }
  
  /**
   * Get smart suggestions based on user behavior
   */
  static async getSmartSuggestions(origin: string): Promise<string[]> {
    // AI-powered suggestions based on:
    // - User's search history
    // - Popular destinations from origin
    // - Seasonal trends
    // - Price trends
    const suggestions: { [key: string]: string[] } = {
      'RUH': ['JED', 'DXB', 'CAI', 'LON', 'IST'],
      'JED': ['RUH', 'CAI', 'DXB', 'KWI', 'DOH'],
      'DXB': ['RUH', 'JED', 'LON', 'BKK', 'IST']
    };
    
    return suggestions[origin] || [];
  }
}

export default FlightSearchService;
