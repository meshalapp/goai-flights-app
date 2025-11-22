/**
 * GOAI Flights - Enhanced UI/UX JavaScript
 * Professional interactions and animations
 * Compatible with Safari & Chrome
 */

(function() {
  'use strict';
  
  // ========== Configuration ==========
  var config = {
    animationDuration: 300,
    loadingDelay: 500,
    skeletonCount: 5,
    filterDebounceDelay: 300
  };
  
  // ========== State Management ==========
  var state = {
    flights: [],
    filteredFlights: [],
    filters: {
      price: { min: 0, max: 10000 },
      stops: [],
      airlines: [],
      times: []
    },
    isLoading: false,
    sortBy: 'price' // price, duration, departure
  };
  
  // ========== Utility Functions ==========
  function $(selector, context) {
    return (context || document).querySelector(selector);
  }
  
  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }
  
  function createElement(tag, className, innerHTML) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (innerHTML) el.innerHTML = innerHTML;
    return el;
  }
  
  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this, args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }
  
  // ========== Loading States ==========
  function showLoading() {
    var overlay = createElement('div', 'goai-loading-overlay');
    overlay.innerHTML = `
      <div class="goai-loading-spinner"></div>
      <div class="goai-loading-text">جاري البحث عن أفضل الرحلات...</div>
    `;
    document.body.appendChild(overlay);
    state.isLoading = true;
  }
  
  function hideLoading() {
    var overlay = $('.goai-loading-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(function() {
        overlay.remove();
      }, config.animationDuration);
    }
    state.isLoading = false;
  }
  
  function showSkeletons(container, count) {
    container.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var skeleton = createElement('div', 'goai-skeleton goai-skeleton-card');
      container.appendChild(skeleton);
    }
  }
  
  // ========== Flight Card Enhancement ==========
  function enhanceFlightCards() {
    console.log('🎨 GOAI: Enhancing flight cards...');
    
    // Wait for Travelpayouts to render cards
    var checkInterval = setInterval(function() {
      var cards = $$('[class*="flight"], [class*="ticket"], [class*="offer"]');
      
      if (cards.length > 0) {
        clearInterval(checkInterval);
        console.log('✅ GOAI: Found ' + cards.length + ' flight cards');
        
        cards.forEach(function(card, index) {
          // Add enhanced classes
          card.classList.add('goai-flight-card', 'goai-animate-slide-up');
          card.style.animationDelay = (index * 0.05) + 's';
          
          // Enhance card structure
          enhanceCardStructure(card);
        });
        
        hideLoading();
      }
    }, 100);
    
    // Timeout after 10 seconds
    setTimeout(function() {
      clearInterval(checkInterval);
      if (state.isLoading) {
        console.warn('⚠️ GOAI: Timeout waiting for flight cards');
        hideLoading();
      }
    }, 10000);
  }
  
  function enhanceCardStructure(card) {
    // Find price element
    var priceEl = card.querySelector('[class*="price"]');
    if (priceEl && !priceEl.classList.contains('goai-price-badge')) {
      priceEl.classList.add('goai-price-badge');
    }
    
    // Find airline info
    var airlineEl = card.querySelector('[class*="airline"]');
    if (airlineEl && !airlineEl.classList.contains('goai-airline-info')) {
      airlineEl.classList.add('goai-airline-info');
    }
    
    // Add hover effects
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-4px)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  }
  
  // ========== Filters System ==========
  function initFilters() {
    console.log('🔍 GOAI: Initializing filters...');
    
    var filtersContainer = $('.goai-filters-container');
    if (!filtersContainer) {
      filtersContainer = createElement('div', 'goai-filters-container goai-animate-fade-in');
      var mainContent = $('[class*="content"], [class*="results"], main');
      if (mainContent && mainContent.parentNode) {
        mainContent.parentNode.insertBefore(filtersContainer, mainContent);
      }
    }
    
    filtersContainer.innerHTML = `
      <div class="goai-filter-section">
        <h3 class="goai-filter-title">السعر</h3>
        <div class="goai-range-slider" id="goai-price-slider">
          <div class="goai-range-track" style="left: 0%; width: 100%;"></div>
          <div class="goai-range-thumb" style="left: 0%;" data-thumb="min"></div>
          <div class="goai-range-thumb" style="left: 100%;" data-thumb="max"></div>
        </div>
        <div class="goai-range-values">
          <span id="goai-price-min">0 ر.س</span>
          <span id="goai-price-max">10,000 ر.س</span>
        </div>
      </div>
      
      <div class="goai-filter-section">
        <h3 class="goai-filter-title">عدد التوقفات</h3>
        <div class="goai-filter-option" data-filter="stops" data-value="0">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>مباشر</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
        <div class="goai-filter-option" data-filter="stops" data-value="1">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>توقف واحد</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
        <div class="goai-filter-option" data-filter="stops" data-value="2+">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>توقفان أو أكثر</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
      </div>
      
      <div class="goai-filter-section">
        <h3 class="goai-filter-title">وقت المغادرة</h3>
        <div class="goai-filter-option" data-filter="time" data-value="morning">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>صباحاً (6:00 - 12:00)</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
        <div class="goai-filter-option" data-filter="time" data-value="afternoon">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>ظهراً (12:00 - 18:00)</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
        <div class="goai-filter-option" data-filter="time" data-value="evening">
          <label style="display: flex; align-items: center; cursor: pointer;">
            <div class="goai-filter-checkbox"></div>
            <span>مساءً (18:00 - 24:00)</span>
          </label>
          <span class="goai-filter-count">0</span>
        </div>
      </div>
    `;
    
    // Attach filter event listeners
    attachFilterListeners();
  }
  
  function attachFilterListeners() {
    // Checkbox filters
    $$('.goai-filter-option').forEach(function(option) {
      option.addEventListener('click', function() {
        var checkbox = this.querySelector('.goai-filter-checkbox');
        checkbox.classList.toggle('checked');
        applyFilters();
      });
    });
    
    // Price range slider
    initPriceSlider();
  }
  
  function initPriceSlider() {
    var slider = $('#goai-price-slider');
    if (!slider) return;
    
    var track = slider.querySelector('.goai-range-track');
    var thumbs = slider.querySelectorAll('.goai-range-thumb');
    var minDisplay = $('#goai-price-min');
    var maxDisplay = $('#goai-price-max');
    
    var isDragging = false;
    var currentThumb = null;
    
    thumbs.forEach(function(thumb) {
      thumb.addEventListener('mousedown', function(e) {
        isDragging = true;
        currentThumb = this;
        e.preventDefault();
      });
    });
    
    document.addEventListener('mousemove', function(e) {
      if (!isDragging || !currentThumb) return;
      
      var rect = slider.getBoundingClientRect();
      var percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      
      currentThumb.style.left = percent + '%';
      
      var isMin = currentThumb.dataset.thumb === 'min';
      var value = Math.round((percent / 100) * 10000);
      
      if (isMin) {
        minDisplay.textContent = value.toLocaleString('ar-SA') + ' ر.س';
        state.filters.price.min = value;
      } else {
        maxDisplay.textContent = value.toLocaleString('ar-SA') + ' ر.س';
        state.filters.price.max = value;
      }
      
      updateTrack();
      applyFilters();
    });
    
    document.addEventListener('mouseup', function() {
      isDragging = false;
      currentThumb = null;
    });
    
    function updateTrack() {
      var minPercent = parseFloat(thumbs[0].style.left);
      var maxPercent = parseFloat(thumbs[1].style.left);
      track.style.left = minPercent + '%';
      track.style.width = (maxPercent - minPercent) + '%';
    }
  }
  
  var applyFilters = debounce(function() {
    console.log('🔍 GOAI: Applying filters...', state.filters);
    
    var cards = $$('.goai-flight-card');
    var visibleCount = 0;
    
    cards.forEach(function(card) {
      var shouldShow = true;
      
      // Price filter
      var priceEl = card.querySelector('[class*="price"]');
      if (priceEl) {
        var priceText = priceEl.textContent.replace(/[^\d]/g, '');
        var price = parseInt(priceText);
        if (price < state.filters.price.min || price > state.filters.price.max) {
          shouldShow = false;
        }
      }
      
      // Show/hide card with animation
      if (shouldShow) {
        card.style.display = 'block';
        card.style.animation = 'goai-fade-in 0.3s ease-out';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });
    
    console.log('✅ GOAI: Showing ' + visibleCount + ' of ' + cards.length + ' flights');
  }, config.filterDebounceDelay);
  
  // ========== Sort System ==========
  function initSortOptions() {
    var sortContainer = createElement('div', 'goai-sort-container');
    sortContainer.innerHTML = `
      <div class="goai-sort-options">
        <button class="goai-sort-btn active" data-sort="price">الأرخص</button>
        <button class="goai-sort-btn" data-sort="duration">الأسرع</button>
        <button class="goai-sort-btn" data-sort="departure">الأبكر</button>
      </div>
    `;
    
    var resultsContainer = $('[class*="results"], [class*="content"]');
    if (resultsContainer) {
      resultsContainer.insertBefore(sortContainer, resultsContainer.firstChild);
    }
    
    $$('.goai-sort-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        $$('.goai-sort-btn').forEach(function(b) { b.classList.remove('active'); });
        this.classList.add('active');
        state.sortBy = this.dataset.sort;
        sortFlights();
      });
    });
  }
  
  function sortFlights() {
    console.log('📊 GOAI: Sorting by ' + state.sortBy);
    // Sorting logic would go here
    // This requires parsing flight data from Travelpayouts cards
  }
  
  // ========== Initialization ==========
  function init() {
    console.log('🚀 GOAI Enhanced UI: Initializing...');
    
    // Show loading state
    showLoading();
    
    // Wait for page to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        setTimeout(startEnhancements, config.loadingDelay);
      });
    } else {
      setTimeout(startEnhancements, config.loadingDelay);
    }
  }
  
  function startEnhancements() {
    console.log('✨ GOAI: Starting enhancements...');
    
    // Enhance existing cards
    enhanceFlightCards();
    
    // Initialize filters
    initFilters();
    
    // Initialize sort options
    // initSortOptions(); // Commented out for now
    
    // Watch for new cards (if Travelpayouts loads more)
    observeNewCards();
  }
  
  function observeNewCards() {
    var observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        mutation.addedNodes.forEach(function(node) {
          if (node.nodeType === 1 && node.matches && node.matches('[class*="flight"], [class*="ticket"]')) {
            enhanceCardStructure(node);
          }
        });
      });
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
  
  // ========== Start ==========
  init();
  
  // Expose API for debugging
  window.GOAI = {
    state: state,
    config: config,
    applyFilters: applyFilters,
    enhanceFlightCards: enhanceFlightCards
  };
  
  console.log('✅ GOAI Enhanced UI: Ready!');
})();
