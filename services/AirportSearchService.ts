// Professional Airport Search Service
// Created by Independent Engineer for GOAI Flights

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Airport } from '@/constants/airports';

export class AirportSearchService {
  private static instance: AirportSearchService;
  private recentSearches: Airport[] = [];
  private popularAirports: Airport[] = [];

  private constructor() {}

  static getInstance(): AirportSearchService {
    if (!AirportSearchService.instance) {
      AirportSearchService.instance = new AirportSearchService();
    }
    return AirportSearchService.instance;
  }

  /**
   * Smart search with multiple strategies
   */
  async searchAirports(
    query: string,
    allAirports: Airport[],
    isRTL: boolean = false
  ): Promise<Airport[]> {
    // Strategy 1: Empty query - return popular
    if (!query || query.length === 0) {
      return this.getPopularAirports(allAirports);
    }

    const normalizedQuery = query.trim().toLowerCase();
    const results: Map<string, { airport: Airport; score: number }> = new Map();

    // Strategy 2: Exact IATA code match (highest priority)
    allAirports.forEach(airport => {
      if (airport.code.toLowerCase() === normalizedQuery) {
        results.set(airport.code, { airport, score: 100 });
      }
    });

    // Strategy 3: IATA code starts with query
    allAirports.forEach(airport => {
      if (airport.code.toLowerCase().startsWith(normalizedQuery) && !results.has(airport.code)) {
        results.set(airport.code, { airport, score: 90 });
      }
    });

    // Strategy 4: City name matches (Arabic or English)
    allAirports.forEach(airport => {
      const cityMatch = isRTL
        ? airport.cityAr?.toLowerCase().includes(normalizedQuery)
        : airport.city.toLowerCase().includes(normalizedQuery);
      
      if (cityMatch && !results.has(airport.code)) {
        const score = airport.city.toLowerCase().startsWith(normalizedQuery) ? 80 : 70;
        results.set(airport.code, { airport, score });
      }
    });

    // Strategy 5: Airport name matches
    allAirports.forEach(airport => {
      const nameMatch = isRTL
        ? airport.nameAr?.toLowerCase().includes(normalizedQuery)
        : airport.name.toLowerCase().includes(normalizedQuery);
      
      if (nameMatch && !results.has(airport.code)) {
        results.set(airport.code, { airport, score: 60 });
      }
    });

    // Strategy 6: Country matches
    allAirports.forEach(airport => {
      if (airport.country.toLowerCase().includes(normalizedQuery) && !results.has(airport.code)) {
        results.set(airport.code, { airport, score: 50 });
      }
    });

    // Sort by score and return top 10
    const sortedResults = Array.from(results.values())
      .sort((a, b) => b.score - a.score)
      .map(item => item.airport)
      .slice(0, 10);

    // Save to recent searches
    if (sortedResults.length > 0) {
      await this.saveRecentSearch(sortedResults[0]);
    }

    return sortedResults.length > 0 ? sortedResults : this.getFallbackAirports();
  }

  /**
   * Get popular airports based on region
   */
  private getPopularAirports(allAirports: Airport[]): Airport[] {
    const popularCodes = [
      'DXB', 'DOH', 'RUH', 'JED', 'CAI',  // Middle East
      'LHR', 'CDG', 'FRA', 'AMS', 'MAD',  // Europe
      'JFK', 'LAX', 'ORD', 'ATL', 'DFW',  // USA
    ];

    return allAirports
      .filter(airport => popularCodes.includes(airport.code))
      .slice(0, 8);
  }

  /**
   * Fallback airports when no results found
   */
  private getFallbackAirports(): Airport[] {
    return [
      {
        code: 'DXB',
        city: 'Dubai',
        cityAr: 'دبي',
        name: 'Dubai International Airport',
        nameAr: 'مطار دبي الدولي',
        country: 'UAE',
        latitude: 25.2532,
        longitude: 55.3657
      },
      {
        code: 'RUH',
        city: 'Riyadh',
        cityAr: 'الرياض',
        name: 'King Khalid International',
        nameAr: 'مطار الملك خالد الدولي',
        country: 'Saudi Arabia',
        latitude: 24.9576,
        longitude: 46.6988
      },
      {
        code: 'JED',
        city: 'Jeddah',
        cityAr: 'جدة',
        name: 'King Abdulaziz International',
        nameAr: 'مطار الملك عبدالعزيز',
        country: 'Saudi Arabia',
        latitude: 21.6796,
        longitude: 39.1565
      },
      {
        code: 'CAI',
        city: 'Cairo',
        cityAr: 'القاهرة',
        name: 'Cairo International Airport',
        nameAr: 'مطار القاهرة الدولي',
        country: 'Egypt',
        latitude: 30.1219,
        longitude: 31.4056
      },
      {
        code: 'IST',
        city: 'Istanbul',
        cityAr: 'اسطنبول',
        name: 'Istanbul Airport',
        nameAr: 'مطار اسطنبول',
        country: 'Turkey',
        latitude: 41.2619,
        longitude: 28.7419
      }
    ];
  }

  /**
   * Save recent search for quick access
   */
  private async saveRecentSearch(airport: Airport): Promise<void> {
    try {
      // Add to recent searches (max 5)
      this.recentSearches = [
        airport,
        ...this.recentSearches.filter(a => a.code !== airport.code)
      ].slice(0, 5);

      // Persist to storage
      await AsyncStorage.setItem(
        'recentAirportSearches',
        JSON.stringify(this.recentSearches)
      );
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  }

  /**
   * Get recent searches
   */
  async getRecentSearches(): Promise<Airport[]> {
    try {
      const saved = await AsyncStorage.getItem('recentAirportSearches');
      if (saved) {
        this.recentSearches = JSON.parse(saved);
      }
      return this.recentSearches;
    } catch (error) {
      console.error('Error loading recent searches:', error);
      return [];
    }
  }

  /**
   * Clear search history
   */
  async clearHistory(): Promise<void> {
    this.recentSearches = [];
    await AsyncStorage.removeItem('recentAirportSearches');
  }
}

// Export singleton instance
export default AirportSearchService.getInstance();
