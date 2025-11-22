/**
 * Performance Optimization Utilities
 * Based on Google's RAIL Performance Model
 * Source: https://web.dev/rail/
 */

import { InteractionManager, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

/**
 * 1. Response: Process user input in under 50ms
 * Based on: Jakob Nielsen's "Response Times: The 3 Important Limits"
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number = 50
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * 2. Animation: Produce frame in 10ms (60fps)
 * Based on: Google's FLIP technique (First, Last, Invert, Play)
 */
export const requestAnimationFrame = (callback: () => void) => {
  if (Platform.OS === 'web') {
    return window.requestAnimationFrame(callback);
  }
  return InteractionManager.runAfterInteractions(callback);
};

/**
 * 3. Idle: Maximize idle time for deferred work
 * Based on: React's Concurrent Mode principles
 */
export const requestIdleCallback = (
  callback: () => void,
  options?: { timeout?: number }
) => {
  if (Platform.OS === 'web' && 'requestIdleCallback' in window) {
    return (window as any).requestIdleCallback(callback, options);
  }
  // Fallback for native
  return setTimeout(callback, options?.timeout || 0);
};

/**
 * 4. Load: Deliver content in under 1000ms
 * Based on: Amazon's finding that 100ms delay = 1% sales loss
 */
export class PerformanceMonitor {
  private static marks: Map<string, number> = new Map();
  
  static mark(name: string) {
    this.marks.set(name, Date.now());
  }
  
  static measure(name: string, startMark: string): number {
    const start = this.marks.get(startMark);
    if (!start) return 0;
    
    const duration = Date.now() - start;
    
    // Log to analytics if over threshold
    if (duration > 1000) {
      console.warn(`⚠️ Slow operation: ${name} took ${duration}ms`);
    }
    
    return duration;
  }
}

/**
 * 5. Image Optimization with Progressive Loading
 * Based on: "Lazy Loading Images and Video" - web.dev
 */
export const optimizeImage = (uri: string, quality: 'low' | 'medium' | 'high' = 'medium') => {
  const qualityMap = {
    low: 0.3,
    medium: 0.6,
    high: 0.9
  };
  
  // For web, use WebP if supported
  if (Platform.OS === 'web' && 'createImageBitmap' in window) {
    return `${uri}?format=webp&quality=${qualityMap[quality]}`;
  }
  
  return uri;
};

/**
 * 6. Network-Aware Loading
 * Based on: "Adaptive Serving" - web.dev
 */
export const getNetworkQuality = async (): Promise<'slow' | 'medium' | 'fast'> => {
  const netInfo = await NetInfo.fetch();
  
  if (!netInfo.isConnected) return 'slow';
  
  // Use effective type if available
  const effectiveType = (netInfo as any).details?.effectiveType;
  
  switch (effectiveType) {
    case 'slow-2g':
    case '2g':
      return 'slow';
    case '3g':
      return 'medium';
    case '4g':
    case '5g':
    default:
      return 'fast';
  }
};

/**
 * 7. Memory Management
 * Based on: "Effective JavaScript Memory Management" - Mozilla
 */
export class MemoryManager {
  private static cache = new Map<string, WeakRef<any>>();
  private static registry = new FinalizationRegistry((key: string) => {
    console.log(`🗑️ Garbage collected: ${key}`);
  });
  
  static set(key: string, value: any) {
    const ref = new WeakRef(value);
    this.cache.set(key, ref);
    this.registry.register(value, key);
  }
  
  static get(key: string) {
    const ref = this.cache.get(key);
    if (!ref) return null;
    
    const value = ref.deref();
    if (!value) {
      this.cache.delete(key);
      return null;
    }
    
    return value;
  }
  
  static clear() {
    this.cache.clear();
  }
}

/**
 * 8. Bundle Size Optimization
 * Based on: "The Cost of JavaScript" - Addy Osmani
 */
export const lazyImport = <T = any>(
  importFn: () => Promise<{ default: T }>
): Promise<T> => {
  return importFn().then(module => module.default);
};

/**
 * 9. First Input Delay (FID) Optimization
 * Based on: Core Web Vitals - Google
 */
export const optimizeInteraction = (handler: Function) => {
  return (...args: any[]) => {
    // Use RAF to ensure smooth interaction
    requestAnimationFrame(() => {
      handler(...args);
    });
  };
};

/**
 * 10. Cumulative Layout Shift (CLS) Prevention
 * Based on: "Optimize Cumulative Layout Shift" - web.dev
 */
export const preventLayoutShift = {
  // Reserve space for dynamic content
  placeholder: {
    image: { width: '100%', aspectRatio: 16/9 },
    text: { minHeight: 20 },
    button: { minHeight: 44 } // iOS minimum
  }
};

export default {
  debounce,
  requestAnimationFrame,
  requestIdleCallback,
  PerformanceMonitor,
  optimizeImage,
  getNetworkQuality,
  MemoryManager,
  lazyImport,
  optimizeInteraction,
  preventLayoutShift
};
