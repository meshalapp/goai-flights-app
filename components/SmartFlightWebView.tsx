import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '@/providers/ThemeProvider';
import { useUser } from '@/providers/UserProvider';
import { useBookings } from '@/providers/BookingProvider';
import { ChevronRight, RefreshCw, Globe } from 'lucide-react-native';
import * as WebBrowser from 'expo-web-browser';

interface SmartFlightWebViewProps {
  searchParams: {
    origin: string;
    destination: string;
    departDate: string;
    returnDate?: string;
    adults: number;
    children: number;
    infants: number;
    cabinClass: string;
  };
  onClose: () => void;
}

export default function SmartFlightWebView({ searchParams, onClose }: SmartFlightWebViewProps) {
  const { colors } = useTheme();
  const { user } = useUser();
  const { currency } = useBookings();
  const webViewRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Build proper Travelpayouts White Label URL
  const buildTravelpayoutsURL = () => {
    // Format date from YYYY-MM-DD to DDMMYYYY for Travelpayouts
    const formatDateForTP = (date: string) => {
      if (!date) return '';
      // Convert YYYY-MM-DD to DDMMYYYY
      const parts = date.split('-');
      if (parts.length === 3) {
        return parts[2] + parts[1] + parts[0]; // DD + MM + YYYY
      }
      return date;
    };
    
    // Build search parameters in the correct format
    const origin = searchParams.origin;
    const destination = searchParams.destination;
    const departDate = formatDateForTP(searchParams.departDate);
    const returnDate = searchParams.returnDate ? formatDateForTP(searchParams.returnDate) : '';
    
    // Construct the URL using the Aviasales/Jetradar format
    // Format: origin-destination-departdate-returndate
    let searchPath = `${origin.toLowerCase()}-${destination.toLowerCase()}-${departDate}`;
    
    if (returnDate) {
      searchPath += `-${returnDate}`;
    }
    
    // Add passengers and class
    const passengers = `${searchParams.adults}${searchParams.children > 0 ? searchParams.children : ''}${searchParams.infants > 0 ? searchParams.infants : ''}`;
    
    // Use Aviasales/Jetradar search URL (Travelpayouts powered)
    const baseURL = `https://search.jetradar.com/flights`;
    const fullURL = `${baseURL}/${searchPath}/${passengers}`;
    
    // Alternative: Use the direct Travelpayouts widget URL
    const alternativeURL = `https://www.aviasales.com/search/${origin}${departDate}${destination}${returnDate || ''}${passengers}`;
    
    console.log('🔗 Search URL:', fullURL);
    console.log('🔗 Alternative URL:', alternativeURL);
    
    // For now, use a simple redirect to Aviasales/Travelpayouts with enforced AR/SAR
    const params = new URLSearchParams({
      origin_iata: origin,
      destination_iata: destination,
      depart_date: searchParams.departDate,
      return_date: searchParams.returnDate || '',
      adults: searchParams.adults.toString(),
      children: searchParams.children.toString(),
      infants: searchParams.infants.toString(),
      trip_class: '0', // economy
      lang: 'ar',
      locale: 'ar',
      language: 'ar',
      one_way: searchParams.returnDate ? 'false' : 'true',
      currency: 'SAR'
    });
    
    // Use the Travelpayouts flights search with marker
    const tpURL = `https://www.travelpayouts.com/flights?marker=650&${params.toString()}`;
    
    console.log('🚀 Final Travelpayouts URL:', tpURL);
    return tpURL;
  };
  
  // CTO Decision: Generate embedded HTML content (kept for reference)
  const generateHTMLContent = () => {
    const formatDateForDisplay = (date: string) => {
      if (!date) return '';
      return date.replace(/-/g, '');
    };
    
    const tripType = searchParams.returnDate ? '2' : '1';
    const cabinClass = searchParams.cabinClass === 'business' ? '1' : 
                      searchParams.cabinClass === 'first' ? '2' : '0';
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="${user?.language || 'ar'}" dir="${user?.language === 'ar' ? 'rtl' : 'ltr'}">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>GOAI Flights</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #ffffff;
            min-height: 100vh;
        }
        .loading {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: #667eea;
            font-size: 18px;
        }
        #tpwl-search { display: none !important; }
        #tpwl-tickets { min-height: 100vh; padding: 10px; }
    </style>
</head>
<body>
    <div class="loading" id="loading">جاري البحث...</div>
    <div id="tpwl-search"></div>
    <div id="tpwl-tickets"></div>
    
    <script>
        // Configuration
        window.TPWL_CONFIGURATION = {
            locale: '${user?.language || 'ar'}',
            currency: '${currency || 'SAR'}',
            marker: '650',
            host: 'flights.goaiapp.com',
            powered_by: false
        };
        
        // Load Travelpayouts Widget
        const script = document.createElement('script');
        script.type = 'module';
        script.src = 'https://tpwdg.com/wl_web/main.js?wl_id=650';
        
        script.onload = function() {
            setTimeout(() => {
                if (window.TPWidgetApp && window.TPWidgetApp.searchForm) {
                    const form = window.TPWidgetApp.searchForm;
                    
                    // Set search parameters
                    form.setOrigin('${searchParams.origin}');
                    form.setDestination('${searchParams.destination}');
                    form.setDepartDate('${searchParams.departDate}');
                    ${searchParams.returnDate ? `form.setReturnDate('${searchParams.returnDate}');` : ''}
                    form.setPassengers({
                        adults: ${searchParams.adults},
                        children: ${searchParams.children},
                        infants: ${searchParams.infants}
                    });
                    form.setCabin('${searchParams.cabinClass}');
                    
                    // Submit search
                    setTimeout(() => {
                        form.submit();
                        document.getElementById('loading').style.display = 'none';
                    }, 1000);
                }
            }, 1000);
        };
        
        document.head.appendChild(script);
    </script>
</body>
</html>`;
    
    return htmlContent;
  };
  
  // Professional URL builder matching LuxuryFlightTransition
  const buildUrl = () => {
    const formatDate = (date: string) => {
      if (!date) return '';
      return date.replace(/-/g, ''); // YYYYMMDD format
    };
    
    // Build hash with all parameters including trip type
    const tripType = searchParams.returnDate ? '2' : '1'; // 2 for round trip, 1 for one way
    
    const hash = [
      searchParams.origin,
      searchParams.destination,
      formatDate(searchParams.departDate),
      searchParams.returnDate ? formatDate(searchParams.returnDate) : '',
      searchParams.adults.toString(),
      searchParams.children.toString(),
      searchParams.infants.toString(),
      searchParams.cabinClass === 'business' ? '1' : searchParams.cabinClass === 'first' ? '2' : '0',
      tripType // Added trip type to hash
    ].join('/');
    
    const params = new URLSearchParams({
      lang: 'ar',
      locale: 'ar',
      language: 'ar',
      currency: 'SAR',
      theme: 'light', // Can be made dynamic based on app theme
      with_request: '1',
      hide_form: 'true',
      auto_search: 'true',
    });
    
    // Use the main flights.goaiapp.com website directly
    // This will work with the existing Travelpayouts setup on your domain
    const baseUrl = 'https://flights.goaiapp.com';
    
    // Build URL with hash parameters for auto-search
    // IMPORTANT: Use file:// URL to load embedded HTML with proper configuration
    const url = `file:///travelpayouts?${params.toString()}`;
    
    console.log('✨ GOAI Professional Integration');
    console.log('🔗 URL:', url);
    console.log('📋 Hash:', hash);
    console.log('🔍 Search Params:', searchParams);
    console.log('🌍 Language:', user?.language);
    console.log('💰 Currency:', currency);
    
    return url;
  };

  // JavaScript to inject into WebView - Enhanced for v8.0
  const injectedJavaScript = `
    (function() {
      console.log('🚀 GOAI WebView Enhanced Injection v8.0');
      
      try {
        if (document && document.documentElement) {
          document.documentElement.lang = 'ar';
          document.documentElement.dir = 'rtl';
        }
        if (document && document.body) {
          document.body.dir = 'rtl';
          document.body.style.direction = 'rtl';
        }
      } catch (e) {}
      
      // Force configuration
      window.GOAI_CONFIG = {
        lang: 'ar',
        currency: 'SAR',
        hideForm: true,
        version: 'v8.0'
      };
      
      // Enhanced communication with the page
      window.GOAI_APP = {
        isWebView: true,
        platform: '${Platform.OS}',
        language: 'ar',
        currency: 'SAR'
      };
      
      // Hide search form more efficiently
      const hideSearchForm = () => {
        // Add class to body for CSS-based hiding
        document.body.classList.add('results-mode');
        
        const selectors = [
          '.tpwl-search-header',
          '#searchHeader',
          '#tpwl-search',
          '.search-form',
          '.tpwl-logo-header'
        ];
        
        selectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            el.classList.add('fade-out');
            setTimeout(() => {
              el.style.display = 'none';
            }, 500);
          });
        });
        
        // Ensure tickets are visible and properly positioned
        const tickets = document.querySelector('#tpwl-tickets');
        if (tickets) {
          tickets.style.paddingTop = '0';
          tickets.style.marginTop = '0';
          tickets.style.minHeight = '100vh';
        }
      };
      
      // Run immediately
      hideSearchForm();
      
      // Run periodically but less frequently for performance
      setTimeout(hideSearchForm, 1000);
      setTimeout(hideSearchForm, 3000);
      
      // Enhanced result monitoring
      let resultCheckCount = 0;
      let lastTicketCount = 0;
      const checkResults = setInterval(() => {
        resultCheckCount++;
        const tickets = document.querySelector('#tpwl-tickets');
        const ticketCount = tickets ? tickets.children.length : 0;
        
        // Check if we have results or if content has loaded
        const hasResults = tickets && (
          ticketCount > 0 || 
          tickets.innerHTML.trim().length > 100
        );
        
        if (hasResults && ticketCount !== lastTicketCount) {
          lastTicketCount = ticketCount;
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'RESULTS_LOADED',
            count: tickets.children.length
          }));
          clearInterval(checkResults);
        }
        
        // Send progress updates
        if (resultCheckCount % 10 === 0) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'SEARCH_PROGRESS',
            progress: Math.min(resultCheckCount / 60, 0.9)
          }));
        }
        
        if (resultCheckCount > 60) {
          clearInterval(checkResults);
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'SEARCH_TIMEOUT',
            finalCount: ticketCount
          }));
        }
      }, 500);
      
      // Send ready signal
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'WEBVIEW_READY',
        url: window.location.href
      }));
      
      true; // Required for injection to work
    })();
  `;

  // CSS to inject
  const injectedCSS = `
    <style>
      .tpwl-search-header,
      #searchHeader,
      #tpwl-search,
      .search-form,
      header,
      footer {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
      }
      
      #tpwl-tickets {
        padding-top: 0 !important;
        margin-top: 0 !important;
      }
      
      body {
        padding-top: 0 !important;
      }
    </style>
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('📨 Message from WebView:', data);
      
      switch (data.type) {
        case 'RESULTS_LOADED':
          setLoading(false);
          console.log(`✅ ${data.count} results loaded`);
          // Optionally track analytics
          break;
          
        case 'SEARCH_PROGRESS':
          // Could update a progress bar here
          console.log(`🔄 Search progress: ${Math.round(data.progress * 100)}%`);
          break;
          
        case 'SEARCH_TIMEOUT':
          setLoading(false);
          console.log(`⏱️ Search timeout with ${data.finalCount} results`);
          if (data.finalCount === 0) {
            Alert.alert(
              user?.language === 'ar' ? 'لا توجد نتائج' : 'No Results',
              user?.language === 'ar' ? 'لم نجد رحلات متاحة. جرب تواريخ أخرى.' : 'No flights found. Try different dates.'
            );
          }
          break;
          
        case 'ERROR':
          setError(true);
          setLoading(false);
          Alert.alert(
            user?.language === 'ar' ? 'خطأ' : 'Error',
            data.message || (user?.language === 'ar' ? 'حدث خطأ أثناء البحث' : 'An error occurred during search')
          );
          break;
          
        case 'URL_BUILT':
          console.log('🔗 URL built:', data.url);
          console.log('📦 Version:', data.version);
          break;
      }
    } catch (error) {
      console.warn('Failed to parse WebView message:', error);
    }
  };

  const handleError = () => {
    setError(true);
    setLoading(false);
    
    if (retryCount < 3) {
      setTimeout(() => {
        setRetryCount(retryCount + 1);
        setError(false);
        setLoading(true);
        webViewRef.current?.reload();
      }, 2000);
    }
  };

  const handleRetry = () => {
    setError(false);
    setLoading(true);
    webViewRef.current?.reload();
  };

  const openInBrowser = async () => {
    const url = buildUrl();
    await WebBrowser.openBrowserAsync(url);
  };

  if (error && retryCount >= 3) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.background }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <ChevronRight size={28} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.errorContainer}>
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            {user?.language === 'ar' ? 'حدث خطأ' : 'Error Occurred'}
          </Text>
          <Text style={[styles.errorMessage, { color: colors.text }]}>
            {user?.language === 'ar' 
              ? 'لم نتمكن من تحميل نتائج البحث'
              : 'Could not load search results'}
          </Text>
          
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <RefreshCw size={20} color="white" />
            <Text style={styles.retryButtonText}>
              {user?.language === 'ar' ? 'إعادة المحاولة' : 'Retry'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.browserButton} onPress={openInBrowser}>
            <Globe size={20} color={colors.primary} />
            <Text style={[styles.browserButtonText, { color: colors.primary }]}>
              {user?.language === 'ar' ? 'فتح في المتصفح' : 'Open in Browser'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <ChevronRight size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {searchParams.origin} → {searchParams.destination}
        </Text>
      </View>
      
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
      
      <WebView
        ref={webViewRef}
        source={{ 
          uri: buildUrl()
        }}
        injectedJavaScript={injectedJavaScript}
        injectedJavaScriptBeforeContentLoaded={`
          window.GOAI_PRELOAD = {
            lang: 'ar',
            currency: 'SAR'
          };
          true;
        `}
        onMessage={handleMessage}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => {
          // Give time for content to load and search to complete
          setTimeout(() => {
            // Only hide loading if we haven't already from results
            setLoading((current) => {
              if (current) {
                console.log('⏰ Load timeout - hiding loading');
                return false;
              }
              return current;
            });
          }, 5000);
        }}
        onError={handleError}
        onHttpError={handleError}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.webViewLoading}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
        style={styles.webView}
        // iOS specific
        allowsBackForwardNavigationGestures={false}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        // Android specific
        domStorageEnabled={true}
        javaScriptEnabled={true}
        mixedContentMode="always"
        // Security
        originWhitelist={['https://*', 'http://*']}
        // Performance
        cacheEnabled={true}
        cacheMode="LOAD_DEFAULT"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  closeButton: {
    marginLeft: 0,
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  webViewLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  browserButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  browserButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
