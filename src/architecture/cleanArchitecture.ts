/**
 * Clean Architecture Implementation
 * Based on: "Clean Architecture" - Robert C. Martin (Uncle Bob)
 * Principle: Dependency Inversion - High-level modules should not depend on low-level modules
 * Source: https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
 */

/**
 * LAYER 1: Domain Layer (Enterprise Business Rules)
 * The innermost layer - contains enterprise-wide business rules
 */

// Entity - Based on Domain-Driven Design (Eric Evans)
export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departure: Airport;
  arrival: Airport;
  departureTime: Date;
  arrivalTime: Date;
  price: Money;
  availableSeats: number;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  coordinates: Coordinates;
}

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Currency {
  code: string;
  symbol: string;
  rate: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * LAYER 2: Application Layer (Application Business Rules)
 * Use Cases - Based on Ivar Jacobson's Use Case Driven Development
 */

export interface SearchFlightsUseCase {
  execute(params: SearchFlightsParams): Promise<Flight[]>;
}

export interface SearchFlightsParams {
  from: string;
  to: string;
  departDate: Date;
  returnDate?: Date;
  passengers: Passengers;
  class: TravelClass;
}

export interface Passengers {
  adults: number;
  children: number;
  infants: number;
}

export enum TravelClass {
  ECONOMY = 'economy',
  PREMIUM_ECONOMY = 'premium_economy',
  BUSINESS = 'business',
  FIRST = 'first'
}

// Implementation following Interface Segregation Principle (ISP)
export class SearchFlightsInteractor implements SearchFlightsUseCase {
  constructor(
    private flightRepository: FlightRepository,
    private currencyService: CurrencyService,
    private analyticsService: AnalyticsService
  ) {}

  async execute(params: SearchFlightsParams): Promise<Flight[]> {
    // Business logic here
    const flights = await this.flightRepository.searchFlights(params);
    
    // Apply business rules
    const filteredFlights = this.applyBusinessRules(flights, params);
    
    // Track analytics
    await this.analyticsService.trackSearch(params);
    
    return filteredFlights;
  }

  private applyBusinessRules(flights: Flight[], params: SearchFlightsParams): Flight[] {
    return flights
      .filter(f => f.availableSeats >= this.getTotalPassengers(params.passengers))
      .sort((a, b) => a.price.amount - b.price.amount);
  }

  private getTotalPassengers(passengers: Passengers): number {
    return passengers.adults + passengers.children + passengers.infants;
  }
}

/**
 * LAYER 3: Interface Adapters Layer
 * Based on: Hexagonal Architecture (Ports and Adapters) - Alistair Cockburn
 */

// Repository Pattern - Martin Fowler's "Patterns of Enterprise Application Architecture"
export interface FlightRepository {
  searchFlights(params: SearchFlightsParams): Promise<Flight[]>;
  getFlightById(id: string): Promise<Flight | null>;
  saveSearch(params: SearchFlightsParams): Promise<void>;
}

// Service interfaces following Dependency Inversion Principle (DIP)
export interface CurrencyService {
  convert(money: Money, targetCurrency: string): Money;
  getCurrentRates(): Promise<Map<string, number>>;
}

export interface AnalyticsService {
  trackSearch(params: SearchFlightsParams): Promise<void>;
  trackBooking(flight: Flight): Promise<void>;
  trackError(error: Error, context?: any): Promise<void>;
}

// Presenter Pattern - for UI adaptation
export class FlightPresenter {
  static toViewModel(flight: Flight): FlightViewModel {
    return {
      id: flight.id,
      displayName: `${flight.airline} ${flight.flightNumber}`,
      route: `${flight.departure.code} → ${flight.arrival.code}`,
      time: this.formatTime(flight.departureTime, flight.arrivalTime),
      price: this.formatPrice(flight.price),
      duration: this.calculateDuration(flight.departureTime, flight.arrivalTime)
    };
  }

  private static formatTime(departure: Date, arrival: Date): string {
    const depTime = departure.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    const arrTime = arrival.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    return `${depTime} - ${arrTime}`;
  }

  private static formatPrice(money: Money): string {
    return `${money.currency.symbol}${money.amount.toFixed(2)}`;
  }

  private static calculateDuration(departure: Date, arrival: Date): string {
    const diff = arrival.getTime() - departure.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  }
}

export interface FlightViewModel {
  id: string;
  displayName: string;
  route: string;
  time: string;
  price: string;
  duration: string;
}

/**
 * LAYER 4: Frameworks & Drivers Layer (External Interfaces)
 * The outermost layer - contains frameworks and tools
 */

// Concrete implementations
export class APIFlightRepository implements FlightRepository {
  private baseURL = 'https://flights.goaiapp.com/api';

  async searchFlights(params: SearchFlightsParams): Promise<Flight[]> {
    const response = await fetch(`${this.baseURL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  async getFlightById(id: string): Promise<Flight | null> {
    const response = await fetch(`${this.baseURL}/flights/${id}`);
    
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    
    return response.json();
  }

  async saveSearch(params: SearchFlightsParams): Promise<void> {
    // Implementation for saving search history
  }
}

// Dependency Injection Container - Based on Martin Fowler's "Inversion of Control Containers"
export class DIContainer {
  private static instance: DIContainer;
  private services = new Map<string, any>();

  static getInstance(): DIContainer {
    if (!this.instance) {
      this.instance = new DIContainer();
    }
    return this.instance;
  }

  register<T>(name: string, factory: () => T): void {
    this.services.set(name, factory);
  }

  resolve<T>(name: string): T {
    const factory = this.services.get(name);
    if (!factory) {
      throw new Error(`Service ${name} not registered`);
    }
    return factory();
  }
}

// Bootstrap the application with proper dependency injection
export function bootstrapApplication() {
  const container = DIContainer.getInstance();

  // Register services
  container.register('FlightRepository', () => new APIFlightRepository());
  container.register('CurrencyService', () => new ConcreteCurrencyService());
  container.register('AnalyticsService', () => new ConcreteAnalyticsService());
  
  // Register use cases
  container.register('SearchFlightsUseCase', () => 
    new SearchFlightsInteractor(
      container.resolve('FlightRepository'),
      container.resolve('CurrencyService'),
      container.resolve('AnalyticsService')
    )
  );
}

// Concrete service implementations
class ConcreteCurrencyService implements CurrencyService {
  convert(money: Money, targetCurrency: string): Money {
    // Implementation
    return money;
  }

  async getCurrentRates(): Promise<Map<string, number>> {
    // Implementation
    return new Map();
  }
}

class ConcreteAnalyticsService implements AnalyticsService {
  async trackSearch(params: SearchFlightsParams): Promise<void> {
    // Implementation
  }

  async trackBooking(flight: Flight): Promise<void> {
    // Implementation
  }

  async trackError(error: Error, context?: any): Promise<void> {
    // Implementation
  }
}
