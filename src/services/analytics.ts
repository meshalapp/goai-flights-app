/**
 * Lightweight Analytics & Monitoring System
 * Console-based logging for development and debugging
 */

export class AnalyticsService {
  private static instance: AnalyticsService;
  private sessionStartTime: number = Date.now();
  private userProperties: Map<string, any> = new Map();
  private metrics: Map<string, any> = new Map();
  
  static getInstance(): AnalyticsService {
    if (!this.instance) {
      this.instance = new AnalyticsService();
    }
    return this.instance;
  }
  
  constructor() {
    console.log('📊 Analytics Service Initialized');
  }
  
  trackEvent(eventName: string, parameters?: Record<string, any>) {
    const enrichedParams = {
      ...parameters,
      timestamp: Date.now(),
      session_duration: Date.now() - this.sessionStartTime,
    };
    
    console.log(`📊 Event: ${eventName}`, enrichedParams);
    this.processBusinessMetrics(eventName, enrichedParams);
  }
  
  trackScreenView(screenName: string, screenClass?: string) {
    console.log(`📱 Screen View: ${screenName}`);
    
    const startTime = Date.now();
    return {
      stop: () => {
        const duration = Date.now() - startTime;
        console.log(`⏱️ Screen ${screenName} duration: ${duration}ms`);
      },
    };
  }
  
  trackFunnel(step: FunnelStep, metadata?: Record<string, any>) {
    const funnelEvents = {
      [FunnelStep.ACQUISITION]: 'user_acquired',
      [FunnelStep.ACTIVATION]: 'user_activated',
      [FunnelStep.RETENTION]: 'user_returned',
      [FunnelStep.REVENUE]: 'revenue_generated',
      [FunnelStep.REFERRAL]: 'user_referred',
    };
    
    this.trackEvent(funnelEvents[step], {
      funnel_step: step,
      ...metadata,
    });
  }
  
  trackMetric(metricName: string, value: number, unit: string = 'ms') {
    console.log(`📈 Metric: ${metricName} = ${value}${unit}`);
    this.checkPerformanceThresholds(metricName, value);
  }
  
  trackError(error: Error, context?: ErrorContext) {
    const enrichedError = {
      message: error.message,
      stack: error.stack,
      context: {
        ...context,
        timestamp: new Date().toISOString(),
      },
    };
    
    console.error('🚨 Error:', enrichedError);
  }
  
  getExperimentVariant(experimentName: string): string {
    const userId = this.userProperties.get('user_id') || 'anonymous';
    const hash = this.hashCode(userId + experimentName);
    const bucket = Math.abs(hash) % 100;
    
    const variant = bucket < 50 ? 'control' : 'variant';
    
    this.trackEvent('experiment_exposure', {
      experiment_name: experimentName,
      variant,
    });
    
    return variant;
  }
  
  private processBusinessMetrics(eventName: string, params: Record<string, any>) {
    switch (eventName) {
      case 'search_initiated':
        this.calculateSearchConversion(params);
        break;
      case 'booking_completed':
        this.calculateRevenue(params);
        break;
      case 'app_opened':
        this.calculateDAU();
        break;
    }
  }
  
  private calculateSearchConversion(params: Record<string, any>) {
    const searches = this.getMetric('daily_searches') || 0;
    this.setMetric('daily_searches', searches + 1);
  }
  
  private calculateRevenue(params: Record<string, any>) {
    const revenue = params.price || 0;
    const dailyRevenue = this.getMetric('daily_revenue') || 0;
    this.setMetric('daily_revenue', dailyRevenue + revenue);
    
    console.log(`💰 Revenue: ${revenue} ${params.currency || 'USD'}`);
  }
  
  private calculateDAU() {
    const today = new Date().toDateString();
    const userId = this.userProperties.get('user_id');
    
    if (userId) {
      const dauKey = `dau_${today}`;
      const users = this.getMetric(dauKey) || new Set();
      users.add(userId);
      this.setMetric(dauKey, users);
    }
  }
  
  private checkPerformanceThresholds(metricName: string, value: number) {
    const thresholds: Record<string, { good: number; needs_improvement: number }> = {
      app_startup_time: { good: 1000, needs_improvement: 3000 },
      screen_load_time: { good: 100, needs_improvement: 300 },
      api_response_time: { good: 200, needs_improvement: 500 },
      memory_usage: { good: 50000000, needs_improvement: 100000000 },
    };
    
    const threshold = thresholds[metricName];
    if (!threshold) return;
    
    let rating: 'good' | 'needs_improvement' | 'poor';
    if (value <= threshold.good) {
      rating = 'good';
    } else if (value <= threshold.needs_improvement) {
      rating = 'needs_improvement';
    } else {
      rating = 'poor';
    }
    
    if (rating === 'poor') {
      console.warn(`⚠️ Performance Issue: ${metricName} = ${value} (${rating})`);
    }
  }
  
  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }
  
  private setMetric(key: string, value: any) {
    this.metrics.set(key, value);
  }
  
  private getMetric(key: string): any {
    return this.metrics.get(key);
  }
}

export enum FunnelStep {
  ACQUISITION = 'acquisition',
  ACTIVATION = 'activation',
  RETENTION = 'retention',
  REVENUE = 'revenue',
  REFERRAL = 'referral',
}

export interface ErrorContext {
  screen?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export default AnalyticsService.getInstance();
