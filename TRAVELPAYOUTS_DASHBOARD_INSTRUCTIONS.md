# 🔧 Travelpayouts Dashboard Configuration

## ⚠️ CRITICAL: Language & Currency Fix

Your app is not working correctly because **Travelpayouts Dashboard settings override URL parameters**.

### Problem
- Dashboard is set to **Arabic** as primary language
- Dashboard is set to **SAR** as primary currency  
- When app sends `lang=en`, Travelpayouts ignores it

### ✅ SOLUTION 1: Change Dashboard Settings (RECOMMENDED)

Go to: https://app.travelpayouts.com/whitelabels/web/650/domain

**Step 1: Website Domain Tab**
1. Change **Language** to: **English** (primary)
2. Keep **Currency** to: **Saudi riyal (SAR)** (or USD if you prefer)
3. Click "Save and continue"

**Step 2: Content Tab**
1. Set **Main language**: **English**
2. Add **Additional languages**: Arabic
3. Set **Main currency**: **USD** or **SAR**
4. Add **Additional currencies**: SAR, USD, EUR, AED, GBP
5. Click "Save and continue"

**WHY:** When English is primary, the widget starts in English by default, then switches based on URL parameter `locale=ar` when Arabic is selected in app.

---

### 🔧 SOLUTION 2: Custom HTML Code (if you can't change dashboard)

Go to: **Custom HTML Code** tab in Dashboard

**Replace the code with this:**

```html
<!-- Force language from URL parameter -->
<script>
(function() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang') || params.get('locale');
  
  if (urlLang) {
    console.log('🌍 Forcing language to:', urlLang);
    
    // Override TPWL_EXTRA before widget loads
    const originalTPWL = window.TPWL_EXTRA;
    Object.defineProperty(window, 'TPWL_EXTRA', {
      get: function() { return originalTPWL; },
      set: function(value) {
        value.locale = urlLang;
        console.log('✅ TPWL_EXTRA.locale set to:', urlLang);
        originalTPWL = value;
      },
      configurable: true
    });
    
    // Also override TPWL_CONFIGURATION
    if (!window.TPWL_CONFIGURATION) {
      window.TPWL_CONFIGURATION = {};
    }
    window.TPWL_CONFIGURATION.locale = urlLang;
  }
})();
</script>
```

**Then add this code AFTER the default widget code:**

```html
<!-- Monitor and force language after widget loads -->
<script>
(function() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang') || params.get('locale') || 'en';
  const urlCurrency = params.get('currency') || 'USD';
  
  let attempts = 0;
  const maxAttempts = 100;
  
  const forceLocale = setInterval(() => {
    attempts++;
    
    if (typeof TPWL_EXTRA !== 'undefined') {
      // Force locale every time
      if (TPWL_EXTRA.locale !== urlLang) {
        TPWL_EXTRA.locale = urlLang;
        TPWL_EXTRA.currency = urlCurrency;
        console.log('🔄 Forced locale to:', urlLang, '| currency:', urlCurrency);
      }
    }
    
    if (attempts >= maxAttempts) {
      clearInterval(forceLocale);
    }
  }, 100);
  
  // Keep forcing for 10 seconds
  setTimeout(() => clearInterval(forceLocale), 10000);
})();
</script>
```

---

### 📱 SOLUTION 3: Alternative - Use Direct Travelpayouts URL

Instead of using White Label, use direct Travelpayouts search URL:

**In your app code** (`app/(tabs)/index.tsx`), change line 214 to:

```typescript
const baseUrl = Platform.select({
  web: '/travelpayouts-fixed.html',
  default: `https://www.aviasales.com/?marker=586&locale=${userLang}&currency=${currency}`
});
```

Then append search parameters.

---

## 🧪 Testing

After making changes:

1. **Clear browser cache** 
2. **Test in app** with English selected
3. **Check console logs** for:
   - `🌍 Language: en`
   - `✅ TPWL_EXTRA.locale set to: en`
4. **Verify results** show in English

---

## 📊 Current Status

Based on screenshots:
- ✅ Dashboard domain: `flights.goaiapp.com`  
- ❌ Primary language: **Arabic** (should be **English**)
- ❌ Primary currency: **SAR** (can be USD or SAR)
- ✅ Additional languages: English (good!)
- ✅ Additional currencies: AED (good!)

**Action Required:** Change primary language to English in Dashboard.

---

## 🔗 Helpful Links

- Dashboard: https://app.travelpayouts.com/whitelabels/web/650
- Docs: https://support.travelpayouts.com/hc/en-us/sections/201828345-White-Label
- API: https://support.travelpayouts.com/hc/en-us/articles/203956163

---

## ⚡ Quick Fix (Without Dashboard Access)

If you **cannot access** Travelpayouts Dashboard, update your HTML file to use **iframe with direct URL**:

This is already implemented in `travelpayouts-fixed.html` - just make sure your app sends correct `lang` parameter (which it already does).

The issue is **100% in Travelpayouts Dashboard settings**, not in your app code.
