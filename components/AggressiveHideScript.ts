/**
 * Aggressive Hide Script for Travelpayouts
 * يخفي: كرت البحث + النوافذ المنبثقة + الإعلانات
 * 3 طبقات حماية: DOM + CSS + MutationObserver
 */

export const generateAggressiveHideScript = () => {
  return `
    (function() {
      'use strict';
      
      console.log('🚀 GOAI Aggressive Hide Mode Activated!');
      
      // ========== القائمة الشاملة للعناصر المراد إخفاؤها ==========
      const HIDE_SELECTORS = [
        // 1. Travelpayouts Search Forms
        '.tpwl-search-header',
        '#searchHeader',
        '.tpwl-logo-header',
        '#tpwl-search',
        '.tp-search-form',
        '.tpwl-search-form',
        '.search-form-container',
        '.flight-search-form',
        '.search-section',
        '.search-wrapper',
        'div[class*="search-form"]',
        'div[class*="search-bar"]',
        'div[class*="SearchForm"]',
        '.search-widget',
        
        // 2. Headers & Navigation
        'header',
        'nav',
        '.header',
        '.navigation',
        '.top-bar',
        '.navbar',
        '[role="navigation"]',
        '[role="banner"]',
        '[class*="Header"]',
        '[class*="header"]',
        '[class*="TopBar"]',
        '[class*="topbar"]',
        '[class*="Navbar"]',
        
        // 3. Cookie Consent & Popups (الأهم!)
        '[class*="cookie"]',
        '[class*="Cookie"]',
        '[id*="cookie"]',
        '[id*="Cookie"]',
        '[class*="consent"]',
        '[class*="Consent"]',
        '[class*="gdpr"]',
        '[class*="GDPR"]',
        '[class*="privacy-banner"]',
        '[class*="privacy-popup"]',
        '.cookie-banner',
        '.cookie-popup',
        '.cookie-consent',
        '.cookies-notice',
        '#cookieConsent',
        '#cookie-banner',
        '#gdpr-banner',
        '.privacy-notice',
        '.privacy-popup',
        
        // 4. Modals & Overlays
        '[class*="modal"]',
        '[class*="Modal"]',
        '[class*="popup"]',
        '[class*="Popup"]',
        '[class*="overlay"]',
        '[class*="Overlay"]',
        '.modal',
        '.popup',
        '.overlay',
        '.modal-backdrop',
        '.modal-overlay',
        '[role="dialog"][class*="cookie"]',
        '[role="dialog"][class*="consent"]',
        'div[style*="position: fixed"][style*="z-index"]',
        'div[style*="position: absolute"][style*="z-index: 9"]',
        
        // 5. Ads & Banners
        '[class*="advertisement"]',
        '[class*="ad-"]',
        '[id*="ad-"]',
        '[class*="banner"]',
        '[class*="Banner"]',
        '.ad',
        '.ads',
        '.advertisement',
        '.ad-container',
        '.ad-wrapper',
        'iframe[src*="doubleclick"]',
        'iframe[src*="googlesyndication"]',
        'iframe[src*="amazon-adsystem"]',
        '[data-ad]',
        '[data-advertisement]',
        
        // 6. Specific to the cookie popup in your screenshot
        'div:has(> div > svg[viewBox="0 0 24 24"])', // Cookie icon container
        'div:has(> button:contains("Accept"))',
        'div:has(> button:contains("Cookies Policy"))',
        'div:has(> p:contains("cookies"))',
        'div:has(> p:contains("better experience"))',
        
        // 7. Bottom bars & Fixed elements
        '[style*="position: fixed"][style*="bottom"]',
        '[style*="position: sticky"]',
        '.bottom-bar',
        '.sticky-footer',
        '.fixed-bottom'
      ];
      
      // ========== الطريقة 1: حقن CSS قوي جداً ==========
      const injectPowerfulCSS = () => {
        // Remove existing style if present
        const existingStyle = document.getElementById('goai-aggressive-hide');
        if (existingStyle) existingStyle.remove();
        
        const style = document.createElement('style');
        style.id = 'goai-aggressive-hide';
        style.innerHTML = HIDE_SELECTORS.map(sel => 
          \`\${sel} {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            position: absolute !important;
            left: -99999px !important;
            top: -99999px !important;
            width: 0 !important;
            height: 0 !important;
            max-width: 0 !important;
            max-height: 0 !important;
            overflow: hidden !important;
            clip: rect(0,0,0,0) !important;
            pointer-events: none !important;
            z-index: -99999 !important;
            transform: scale(0) !important;
          }\`
        ).join('\\n');
        
        // Additional global rules
        style.innerHTML += \`
          /* Hide any fixed/absolute positioned overlays */
          body > div[style*="position: fixed"],
          body > div[style*="position: absolute"] {
            display: none !important;
          }
          
          /* Hide cookie/popup related animations */
          @keyframes * { to { opacity: 0 !important; } }
          
          /* Ensure body is not blocked */
          body, html {
            overflow: auto !important;
            position: relative !important;
          }
          
          /* Remove blur effects often used with popups */
          .blur, [class*="blur"] {
            filter: none !important;
            backdrop-filter: none !important;
          }
          
          /* Force results to be visible and on top */
          #tpwl-tickets, .tpwl-tickets, .tickets, .results, main {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            position: relative !important;
            z-index: 1 !important;
          }
        \`;
        
        document.head.appendChild(style);
        console.log('✅ Powerful CSS injected');
      };
      
      // ========== الطريقة 2: حذف مباشر من DOM ==========
      const removeElementsDirectly = () => {
        let removedCount = 0;
        
        HIDE_SELECTORS.forEach(selector => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
              // Special handling for cookie popups - remove parent containers too
              if (selector.includes('cookie') || selector.includes('consent') || 
                  selector.includes('gdpr') || selector.includes('privacy')) {
                // Try to remove the parent container as well
                let parent = el.parentElement;
                while (parent && parent !== document.body) {
                  const style = window.getComputedStyle(parent);
                  if (style.position === 'fixed' || style.position === 'absolute') {
                    parent.remove();
                    removedCount++;
                    console.log('🗑️ Removed parent container:', parent.className);
                    break;
                  }
                  parent = parent.parentElement;
                }
              }
              
              // Remove the element itself
              if (el && el.parentNode) {
                el.remove();
                removedCount++;
              }
            });
          } catch (e) {
            // Silently handle errors
          }
        });
        
        // Special case: Remove elements by text content
        const textsToRemove = ['cookie', 'consent', 'privacy', 'accept', 'agree'];
        document.querySelectorAll('div, p, span, button').forEach(el => {
          const text = el.textContent?.toLowerCase() || '';
          if (textsToRemove.some(t => text.includes(t)) && 
              window.getComputedStyle(el).position === 'fixed') {
            el.remove();
            removedCount++;
          }
        });
        
        if (removedCount > 0) {
          console.log(\`🧹 Removed \${removedCount} unwanted elements\`);
        }
      };
      
      // ========== الطريقة 3: MutationObserver للمراقبة المستمرة ==========
      const setupPersistentObserver = () => {
        const observer = new MutationObserver((mutations) => {
          let shouldClean = false;
          
          mutations.forEach(mutation => {
            // Check added nodes
            mutation.addedNodes.forEach(node => {
              if (node.nodeType === 1) { // Element node
                const element = node;
                const classList = element.className || '';
                const id = element.id || '';
                const text = element.textContent?.toLowerCase() || '';
                
                // Check if it's a popup/cookie banner
                if (classList.includes('cookie') || classList.includes('consent') ||
                    classList.includes('modal') || classList.includes('popup') ||
                    id.includes('cookie') || id.includes('consent') ||
                    text.includes('cookie') || text.includes('privacy')) {
                  
                  console.log('⚡ Detected unwanted element, removing:', element);
                  element.remove();
                  shouldClean = true;
                }
                
                // Check if it's a fixed/absolute overlay
                const style = window.getComputedStyle(element);
                if ((style.position === 'fixed' || style.position === 'absolute') &&
                    style.zIndex && parseInt(style.zIndex) > 1000) {
                  element.remove();
                  shouldClean = true;
                }
              }
            });
            
            // Check for attribute changes that might show elements
            if (mutation.type === 'attributes') {
              const target = mutation.target;
              if (target.style && (target.style.display === 'block' || 
                  target.style.visibility === 'visible')) {
                HIDE_SELECTORS.forEach(sel => {
                  if (target.matches && target.matches(sel)) {
                    target.style.display = 'none';
                    shouldClean = true;
                  }
                });
              }
            }
          });
          
          // Re-run cleaning if needed
          if (shouldClean) {
            setTimeout(() => {
              removeElementsDirectly();
              injectPowerfulCSS();
            }, 10);
          }
        });
        
        // Start observing with aggressive settings
        observer.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class', 'id'],
          characterData: false
        });
        
        console.log('👁️ Persistent observer activated');
        return observer;
      };
      
      // ========== وظائف مساعدة إضافية ==========
      
      // Override window.open to prevent popups
      const originalOpen = window.open;
      window.open = function(...args) {
        console.log('🚫 Blocked popup:', args[0]);
        return null;
      };
      
      // Block alert/confirm dialogs that might be cookie related
      const originalAlert = window.alert;
      const originalConfirm = window.confirm;
      window.alert = function(msg) {
        if (msg?.toLowerCase().includes('cookie')) {
          console.log('🚫 Blocked cookie alert');
          return;
        }
        return originalAlert.apply(this, arguments);
      };
      window.confirm = function(msg) {
        if (msg?.toLowerCase().includes('cookie')) {
          console.log('🚫 Auto-rejected cookie confirm');
          return false;
        }
        return originalConfirm.apply(this, arguments);
      };
      
      // Override addEventListener to catch cookie consent events
      const originalAddEventListener = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function(type, listener, options) {
        if (type === 'click' || type === 'submit') {
          const wrappedListener = function(event) {
            const target = event.target;
            if (target && target.textContent) {
              const text = target.textContent.toLowerCase();
              if (text.includes('accept') || text.includes('agree') || 
                  text.includes('cookie') || text.includes('consent')) {
                console.log('🚫 Blocked cookie consent interaction');
                event.preventDefault();
                event.stopPropagation();
                return false;
              }
            }
            return listener.apply(this, arguments);
          };
          return originalAddEventListener.call(this, type, wrappedListener, options);
        }
        return originalAddEventListener.apply(this, arguments);
      };
      
      // ========== التنفيذ الرئيسي ==========
      const executeAgressiveHide = () => {
        console.log('🎯 Starting aggressive hide sequence...');
        
        // Step 1: Inject CSS immediately
        injectPowerfulCSS();
        
        // Step 2: Remove elements
        removeElementsDirectly();
        
        // Step 3: Setup observer
        setupPersistentObserver();
        
        // Step 4: Ensure results are visible
        const showResults = () => {
          const results = document.querySelector('#tpwl-tickets, .tpwl-tickets, .tickets, .results, main');
          if (results) {
            results.scrollIntoView({ behavior: 'smooth', block: 'start' });
            results.style.cssText = 'display: block !important; opacity: 1 !important; visibility: visible !important;';
          }
        };
        
        // Step 5: Multiple passes for persistent elements
        const timings = [0, 100, 300, 500, 1000, 1500, 2000, 3000, 5000];
        timings.forEach(delay => {
          setTimeout(() => {
            removeElementsDirectly();
            showResults();
          }, delay);
        });
        
        console.log('✅ Aggressive hide sequence completed');
      };
      
      // ========== التشغيل ==========
      
      // Execute immediately
      executeAgressiveHide();
      
      // Execute on DOM ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', executeAgressiveHide);
      }
      
      // Execute on window load
      window.addEventListener('load', executeAgressiveHide);
      
      // Periodic execution for stubborn elements
      setInterval(() => {
        const hasCookiePopup = document.querySelector('[class*="cookie"], [class*="consent"]');
        if (hasCookiePopup) {
          console.log('🔄 Found persistent popup, removing...');
          removeElementsDirectly();
        }
      }, 2000);
      
      // Log success
      console.log('💪 GOAI Aggressive Hide Mode: FULLY ARMED AND OPERATIONAL');
      
      true;
    })();
  `;
};

export default generateAggressiveHideScript;
