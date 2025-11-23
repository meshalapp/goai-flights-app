import { WebView } from 'react-native-webview';
import React from "react";
import type {
  WebViewMessage,
  WebViewBridgeConfig,
  TravelpayoutsConfig,
} from '@/types/booking';

export class WebViewBridge {
  private webViewRef: React.RefObject<WebView> | null = null;
  private config: WebViewBridgeConfig;
  private messageQueue: WebViewMessage[] = [];
  private isReady: boolean = false;

  constructor(config: WebViewBridgeConfig = {}) {
    this.config = config;
    console.log('🌉 WebViewBridge initialized');
  }

  setWebViewRef(ref: React.RefObject<WebView> | null): void {
    this.webViewRef = ref;
    console.log('🌉 WebView reference set');
  }

  setReady(ready: boolean): void {
    this.isReady = ready;
    if (ready && this.messageQueue.length > 0) {
      console.log(`🌉 Flushing ${this.messageQueue.length} queued messages`);
      this.messageQueue.forEach((msg) => this.sendToWebView(msg));
      this.messageQueue = [];
    }
  }

  handleMessage(event: any): void {
    try {
      const message: WebViewMessage = JSON.parse(event.nativeEvent.data);
      
      console.log('📨 [WebViewBridge] Message received:', {
        type: message.type,
        timestamp: message.timestamp,
        messageId: message.messageId,
      });

      this.routeMessage(message);
      
      this.logAnalytics({
        eventName: 'webview_message_received',
        eventCategory: 'webview',
        eventProperties: {
          messageType: message.type,
          messageId: message.messageId,
        },
      });
    } catch (error) {
      console.error('❌ [WebViewBridge] Failed to parse message:', error);
      this.config.onError?.({
        error: String(error),
        errorType: 'script',
        fatal: false,
        context: { raw: event.nativeEvent.data },
      });
    }
  }

  private routeMessage(message: WebViewMessage): void {
    switch (message.type) {
      case 'WIDGET_LOADED':
        console.log('✅ Widget loaded:', message.payload);
        this.config.onWidgetLoaded?.(message.payload);
        break;

      case 'FORM_FILLED':
        console.log('📝 Form filled:', message.payload);
        this.config.onFormFilled?.(message.payload);
        break;

      case 'SEARCH_STARTED':
        console.log('🔍 Search started:', message.payload);
        this.config.onSearchStarted?.(message.payload);
        break;

      case 'RESULTS_READY':
        console.log('✅ Results ready:', message.payload);
        this.config.onResultsReady?.(message.payload);
        break;

      case 'RESULTS_ERROR':
        console.error('❌ Results error:', message.payload);
        this.config.onResultsError?.(message.payload);
        break;

      case 'LOADING_PROGRESS':
        this.config.onLoadingProgress?.(message.payload);
        break;

      case 'BOOKING_SELECTED':
        console.log('🎫 Booking selected:', message.payload);
        this.config.onBookingSelected?.(message.payload);
        break;

      case 'BOOKING_COMPLETED':
        console.log('✅ Booking completed:', message.payload);
        this.config.onBookingCompleted?.(message.payload);
        break;

      case 'ANALYTICS_EVENT':
        this.config.onAnalyticsEvent?.(message.payload);
        break;

      case 'NAVIGATION':
        this.config.onNavigation?.(message.payload);
        break;

      case 'ERROR':
        console.error('❌ WebView error:', message.payload);
        this.config.onError?.(message.payload);
        break;

      case 'PERFORMANCE_METRIC':
        console.log('📊 Performance metric:', message.payload);
        this.config.onPerformanceMetric?.(message.payload);
        break;

      case 'STATE_SYNC':
        console.log('🔄 State sync:', message.payload);
        this.config.onStateSync?.(message.payload);
        break;

      default:
        console.warn('⚠️ Unknown message type:', (message as any).type);
    }
  }

  sendToWebView<T extends WebViewMessage>(message: T): void {
    if (!this.isReady || !this.webViewRef?.current) {
      console.log('⏳ WebView not ready, queuing message:', message.type);
      this.messageQueue.push(message);
      return;
    }

    try {
      const messageString = JSON.stringify(message);
      const script = `
        (function() {
          try {
            const message = ${messageString};
            window.postMessage(message, '*');
            console.log('📤 Message from React Native:', message.type);
          } catch (e) {
            console.error('❌ Failed to receive message from React Native:', e);
          }
        })();
      `;

      this.webViewRef.current.injectJavaScript(script);
      
      console.log('📤 [WebViewBridge] Message sent to WebView:', message.type);
    } catch (error) {
      console.error('❌ [WebViewBridge] Failed to send message:', error);
    }
  }

  requestRefresh(): void {
    this.sendToWebView({
      type: 'REQUEST_REFRESH' as any,
      timestamp: Date.now(),
      messageId: this.generateMessageId(),
    } as any);
  }

  syncState(state: Record<string, any>): void {
    this.sendToWebView({
      type: 'STATE_SYNC',
      timestamp: Date.now(),
      messageId: this.generateMessageId(),
      payload: { state },
    });
  }

  updateConfig(config: Partial<WebViewBridgeConfig>): void {
    this.config = { ...this.config, ...config };
    console.log('🔧 WebViewBridge config updated');
  }

  private logAnalytics(event: {
    eventName: string;
    eventCategory: string;
    eventProperties: Record<string, any>;
  }): void {
    this.config.onAnalyticsEvent?.(event);
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  destroy(): void {
    this.webViewRef = null;
    this.messageQueue = [];
    this.isReady = false;
    console.log('🌉 WebViewBridge destroyed');
  }
}

export function buildTravelpayoutsURL(config: TravelpayoutsConfig): string {
  const params = new URLSearchParams({
    lang: 'ar',
    locale: 'ar',
    language: 'ar',
    currency: 'SAR',
    theme: config.theme,
    origin_iata: config.originIata,
    destination_iata: config.destinationIata,
    depart_date: config.departDate,
    adults: config.adults.toString(),
    children: config.children.toString(),
    infants: config.infants.toString(),
    trip_class: config.tripClass,
  });

  if (config.returnDate) {
    params.append('return_date', config.returnDate);
  }

  const url = `https://flights.goaiapp.com/?${params.toString()}`;
  
  console.log('🔗 Built Travelpayouts URL:', url);
  
  return url;
}

export function generateWebViewHTML(config: TravelpayoutsConfig): string {
  const isRTL = ['ar', 'he', 'fa', 'ur'].includes(config.locale);
  
  const loadingTexts: Record<string, string> = {
    en: 'Searching for flights...',
    ar: 'جاري البحث عن الرحلات...',
    es: 'Buscando vuelos...',
    fr: 'Recherche de vols...',
    de: 'Suche nach Flügen...',
  };

  const formatDate = (date: string): string => {
    if (!date || date.length !== 8) return '';
    return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
  };

  return `
<!DOCTYPE html>
<html lang="${config.locale}" dir="${isRTL ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GOAI Flights</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif;
      background: ${config.theme === 'dark' ? '#0f0f0f' : '#F8F9FA'};
      color: ${config.theme === 'dark' ? '#eee' : '#000'};
      margin: 0;
      padding: 0;
    }
    
    #loadingScreen {
      position: fixed;
      inset: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      transition: opacity 0.5s ease;
    }
    
    #loadingScreen.hidden {
      opacity: 0;
      pointer-events: none;
    }
    
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    .loadingText {
      color: white;
      font-size: 18px;
      font-weight: 600;
      margin-top: 20px;
      text-align: center;
    }
    
    #tpwl-search, #tpwl-tickets {
      width: 100%;
    }
    
    .tpwl-logo-header, .tpwl-search-header, header, footer {
      display: none !important;
    }
  </style>
</head>
<body>

<div id="loadingScreen">
  <div class="spinner"></div>
  <div class="loadingText">${loadingTexts[config.locale] || loadingTexts.en}</div>
</div>

<div id="tpwl-search"></div>
<div id="tpwl-tickets"></div>

<script>
(function() {
  'use strict';
  
  const startTime = performance.now();
  
  console.log('🚀 GOAI Professional Data Transfer v1.0');
  
  const config = ${JSON.stringify({
    ...config,
    departDate: formatDate(config.departDate),
    returnDate: config.returnDate ? formatDate(config.returnDate) : undefined,
  })};
  
  function sendMessage(type, payload = {}) {
    const message = {
      type: type,
      timestamp: Date.now(),
      messageId: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      payload: payload
    };
    
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
      console.log('📤 Sent to React Native:', type);
    }
    
    return message;
  }
  
  function sendPerformanceMetric(metricName, value, unit = 'ms') {
    sendMessage('PERFORMANCE_METRIC', {
      metricName: metricName,
      value: value,
      unit: unit
    });
  }
  
  function sendAnalytics(eventName, eventCategory, eventProperties = {}) {
    sendMessage('ANALYTICS_EVENT', {
      eventName: eventName,
      eventCategory: eventCategory,
      eventProperties: eventProperties
    });
  }
  
  window.TPWL_CONFIGURATION = {
    locale: config.locale,
    currency: config.currency,
    resultsURL: "https://flights.goaiapp.com"
  };
  
  let tpwlExtraValue = null;
  Object.defineProperty(window, 'TPWL_EXTRA', {
    get() { return tpwlExtraValue; },
    set(value) {
      if (value) {
        value.locale = config.locale;
        value.currency = config.currency;
      }
      tpwlExtraValue = value;
    },
    configurable: true,
    enumerable: true
  });
  
  const scriptLoadStart = performance.now();
  const script = document.createElement("script");
  script.async = 1;
  script.type = "module";
  script.src = "https://tpwdg.com/wl_web/main.js?wl_id=650";
  
  script.onload = function() {
    const scriptLoadTime = performance.now() - scriptLoadStart;
    sendPerformanceMetric('widget_script_load', scriptLoadTime);
    
    sendMessage('WIDGET_LOADED', {
      locale: config.locale,
      currency: config.currency,
      widgetVersion: '1.0'
    });
    
    const interval = setInterval(() => {
      if (window.TPWL_EXTRA) {
        window.TPWL_EXTRA.locale = config.locale;
        window.TPWL_EXTRA.currency = config.currency;
      }
    }, 100);
    
    setTimeout(() => clearInterval(interval), 10000);
    
    waitAndFill();
  };
  
  script.onerror = function() {
    sendMessage('ERROR', {
      error: 'Failed to load widget script',
      errorType: 'script',
      fatal: true
    });
  };
  
  document.head.appendChild(script);
  
  function waitAndFill() {
    let tries = 0;
    const check = setInterval(() => {
      tries++;
      
      if (window.TPWidgetApp && TPWidgetApp.searchForm) {
        clearInterval(check);
        
        sendPerformanceMetric('widget_ready', performance.now() - startTime);
        
        setTimeout(() => {
          try {
            if (config.originIata) TPWidgetApp.searchForm.setOrigin(config.originIata);
            if (config.destinationIata) TPWidgetApp.searchForm.setDestination(config.destinationIata);
            if (config.departDate) TPWidgetApp.searchForm.setDepartDate(config.departDate);
            if (config.returnDate) TPWidgetApp.searchForm.setReturnDate(config.returnDate);
            
            TPWidgetApp.searchForm.setPassengers({
              adults: config.adults || 1,
              children: config.children || 0,
              infants: config.infants || 0
            });
            
            TPWidgetApp.searchForm.setCabin(config.tripClass);
            
            sendMessage('FORM_FILLED', {
              origin: config.originIata,
              destination: config.destinationIata,
              departDate: config.departDate,
              returnDate: config.returnDate,
              passengers: {
                adults: config.adults,
                children: config.children,
                infants: config.infants
              },
              tripClass: config.tripClass
            });
            
            setTimeout(() => {
              const searchStartTime = performance.now();
              
              sendMessage('SEARCH_STARTED', {
                searchId: 'search_' + Date.now(),
                searchParams: {
                  origin: config.originIata,
                  destination: config.destinationIata,
                  departureDate: config.departDate,
                  returnDate: config.returnDate,
                  adults: config.adults,
                  children: config.children,
                  infants: config.infants,
                  tripClass: config.tripClass
                }
              });
              
              TPWidgetApp.searchForm.submit();
              
              let checks = 0;
              const monitor = setInterval(() => {
                checks++;
                
                sendMessage('LOADING_PROGRESS', {
                  progress: Math.min(checks * 0.05, 0.95),
                  phase: checks < 5 ? 'initializing' : checks < 15 ? 'loading' : checks < 40 ? 'searching' : 'rendering'
                });
                
                const tickets = document.querySelector('#tpwl-tickets');
                
                if (tickets && tickets.children.length > 0) {
                  const searchDuration = performance.now() - searchStartTime;
                  
                  sendPerformanceMetric('search_duration', searchDuration);
                  
                  const resultElements = tickets.querySelectorAll('.ticket-card, [class*="ticket"], [class*="result"]');
                  
                  sendMessage('RESULTS_READY', {
                    resultsCount: resultElements.length,
                    searchDuration: searchDuration,
                    locale: config.locale,
                    currency: config.currency
                  });
                  
                  sendAnalytics('search_completed', 'search', {
                    origin: config.originIata,
                    destination: config.destinationIata,
                    resultsCount: resultElements.length,
                    duration: searchDuration
                  });
                  
                  document.getElementById('loadingScreen').classList.add('hidden');
                  
                  clearInterval(monitor);
                }
                
                if (checks > 60) {
                  sendMessage('RESULTS_ERROR', {
                    error: 'Search timeout',
                    errorCode: 'TIMEOUT',
                    recoverable: true
                  });
                  
                  clearInterval(monitor);
                  document.getElementById('loadingScreen').classList.add('hidden');
                }
              }, 500);
            }, 1500);
          } catch (e) {
            sendMessage('ERROR', {
              error: e.message,
              errorType: 'script',
              fatal: false,
              context: { stage: 'form_fill' }
            });
            
            document.getElementById('loadingScreen').classList.add('hidden');
          }
        }, 1000);
      }
      
      if (tries > 40) {
        clearInterval(check);
        
        sendMessage('ERROR', {
          error: 'Widget initialization timeout',
          errorType: 'script',
          fatal: true
        });
        
        document.getElementById('loadingScreen').classList.add('hidden');
      }
    }, 500);
  }
  
  setTimeout(() => {
    document.getElementById('loadingScreen').classList.add('hidden');
  }, 25000);
  
  window.addEventListener('message', function(event) {
    try {
      const data = event.data;
      console.log('📥 Message from React Native:', data.type);
      
      if (data.type === 'REQUEST_REFRESH') {
        location.reload();
      }
    } catch (e) {
      console.error('Failed to handle message from React Native:', e);
    }
  });
  
})();
</script>

</body>
</html>
  `;
}
