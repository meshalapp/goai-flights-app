import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager } from 'react-native';
import ar from './ar.json';

const isRTLDevice = I18nManager.isRTL;
const defaultLanguage = isRTLDevice ? 'ar' : 'en';

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  lng: defaultLanguage,
  fallbackLng: 'ar',
  resources: {
    ar: { translation: ar },
    en: { translation: ar },
  },
  interpolation: { escapeValue: false },
});

export default i18n;
