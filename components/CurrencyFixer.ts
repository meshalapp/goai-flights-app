/**
 * Currency Fixer for WebView
 * Fixes currency display issues on flights.goaiapp.com
 */

export const generateCurrencyFixerScript = (targetCurrency: string = 'SAR') => {
  // Exchange rates (approximate - should be fetched from API in production)
  const exchangeRates: Record<string, number> = {
    'USD': 1,
    'SAR': 3.75,
    'EUR': 0.92,
    'AED': 3.67,
    'GBP': 0.79,
    'JPY': 149.50,
    'CNY': 7.24,
    'INR': 83.12,
    'KWD': 0.31,
    'QAR': 3.64,
    'OMR': 0.38,
    'BHD': 0.38,
    'EGP': 30.90,
    'JOD': 0.71,
    'LBP': 89500,
  };

  const currencySymbols: Record<string, string> = {
    'USD': '$',
    'SAR': 'ر.س',
    'EUR': '€',
    'AED': 'د.إ',
    'GBP': '£',
    'JPY': '¥',
    'CNY': '¥',
    'INR': '₹',
    'KWD': 'د.ك',
    'QAR': 'ر.ق',
    'OMR': 'ر.ع',
    'BHD': 'د.ب',
    'EGP': 'ج.م',
    'JOD': 'د.أ',
    'LBP': 'ل.ل',
  };

  return `
    (function() {
      'use strict';
      
      console.log('💱 Currency Fixer Script Loaded - Target: ${targetCurrency}');
      
      const targetCurrency = '${targetCurrency}';
      const exchangeRate = ${exchangeRates[targetCurrency] || 1};
      const currencySymbol = '${currencySymbols[targetCurrency] || targetCurrency + ' '}';
      
      // Function to detect and convert prices
      const convertPrice = (priceText) => {
        // Extract number from price string (handles $, USD, etc.)
        const match = priceText.match(/[\\d,]+\\.?\\d*/);
        if (!match) return priceText;
        
        const usdPrice = parseFloat(match[0].replace(/,/g, ''));
        if (isNaN(usdPrice)) return priceText;
        
        // Convert to target currency
        const convertedPrice = Math.round(usdPrice * exchangeRate);
        
        // Format with appropriate symbol
        if (targetCurrency === 'SAR' || targetCurrency === 'AED' || targetCurrency === 'QAR') {
          return currencySymbol + ' ' + convertedPrice.toLocaleString();
        } else {
          return currencySymbol + convertedPrice.toLocaleString();
        }
      };
      
      // Function to fix all prices on page
      const fixAllPrices = () => {
        // Target price elements (common patterns)
        const selectors = [
          // Direct price displays
          '[class*="price"]',
          '[class*="Price"]',
          '[class*="cost"]',
          '[class*="Cost"]',
          '[class*="amount"]',
          '[class*="Amount"]',
          '[class*="fare"]',
          '[class*="Fare"]',
          '[class*="total"]',
          '[class*="Total"]',
          '[id*="price"]',
          '[id*="Price"]',
          // Common patterns in flight results
          '.flight-price',
          '.ticket-price',
          '.result-price',
          '.price-display',
          '.price-tag',
          '.price-value',
          // Text nodes containing $
          'span:contains("$")',
          'div:contains("$")',
          'p:contains("$")',
          'b:contains("$")',
          'strong:contains("$")'
        ];
        
        // Process each selector
        selectors.forEach(selector => {
          try {
            document.querySelectorAll(selector).forEach(element => {
              const text = element.textContent || '';
              // Check if it contains a price pattern
              if (/[$]\\s*[\\d,]+/.test(text) || /\\d+\\s*(USD|usd)/.test(text)) {
                const originalText = text;
                const convertedText = convertPrice(text);
                if (originalText !== convertedText) {
                  element.textContent = convertedText;
                  element.setAttribute('data-original-price', originalText);
                  element.setAttribute('data-currency-fixed', 'true');
                  console.log('💰 Converted:', originalText, '→', convertedText);
                }
              }
            });
          } catch (e) {
            // Silently handle selector errors
          }
        });
        
        // Also scan all text nodes for dollar amounts
        const walk = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
          null,
          false
        );
        
        const textNodes = [];
        let node;
        while (node = walk.nextNode()) {
          if (/[$]\\s*[\\d,]+/.test(node.nodeValue)) {
            textNodes.push(node);
          }
        }
        
        textNodes.forEach(node => {
          const originalText = node.nodeValue;
          const convertedText = convertPrice(originalText);
          if (originalText !== convertedText) {
            node.nodeValue = convertedText;
            console.log('📝 Text converted:', originalText, '→', convertedText);
          }
        });
      };
      
      // Fix currency selector/display if it exists
      const fixCurrencyDisplay = () => {
        // Update any currency dropdown or display
        const currencySelectors = document.querySelectorAll(
          '[class*="currency"], [id*="currency"], select[name*="currency"]'
        );
        
        currencySelectors.forEach(element => {
          if (element.tagName === 'SELECT') {
            // Set dropdown value
            element.value = targetCurrency;
          } else if (element.textContent && element.textContent.includes('USD')) {
            // Replace USD text with target currency
            element.textContent = element.textContent.replace(/USD/g, targetCurrency);
          }
        });
        
        // Fix the header currency display (as seen in the screenshot)
        const headerCurrency = document.querySelector('.currency-display, .header-currency, [class*="currency"][class*="header"]');
        if (headerCurrency) {
          headerCurrency.textContent = targetCurrency;
        }
      };
      
      // Mutation observer to handle dynamic content
      const observer = new MutationObserver((mutations) => {
        let shouldFix = false;
        mutations.forEach(mutation => {
          if (mutation.addedNodes.length > 0) {
            mutation.addedNodes.forEach(node => {
              if (node.nodeType === 1) { // Element node
                const text = node.textContent || '';
                if (/[$]\\s*[\\d,]+/.test(text)) {
                  shouldFix = true;
                }
              }
            });
          }
        });
        
        if (shouldFix) {
          setTimeout(fixAllPrices, 100);
        }
      });
      
      // Start observing
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
      
      // Initial fix
      fixAllPrices();
      fixCurrencyDisplay();
      
      // Periodic fix for delayed content
      setTimeout(fixAllPrices, 500);
      setTimeout(fixAllPrices, 1000);
      setTimeout(fixAllPrices, 2000);
      setTimeout(fixAllPrices, 3000);
      
      // Fix on scroll (lazy loaded content)
      let scrollTimeout;
      window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(fixAllPrices, 300);
      });
      
      console.log('✅ Currency Fixer Active - Converting to', targetCurrency);
      
      // Return success
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
        JSON.stringify({
          type: 'currency_fix_applied',
          currency: targetCurrency,
          rate: exchangeRate
        })
      );
      
      true;
    })();
  `;
};

export default generateCurrencyFixerScript;
