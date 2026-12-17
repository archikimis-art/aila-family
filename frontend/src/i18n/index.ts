import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Only ship FR + EN in the initial bundle; other locales load on demand
import fr from './locales/fr.json';
import en from './locales/en.json';

const LANGUAGE_STORAGE_KEY = 'aila_user_language';

export const LANGUAGES = [
  { code: 'fr', name: 'Français', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'en', name: 'English', flag: '🇬🇧', nativeName: 'English' },
  { code: 'es', name: 'Español', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'pt', name: 'Português', flag: '🇧🇷', nativeName: 'Português' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹', nativeName: 'Italiano' },
];

const resources = {
  fr: { translation: fr },
  en: { translation: en },
};

const localeLoaders: Record<string, () => Promise<{ default?: object } | object>> = {
  es: () => import('./locales/es.json'),
  pt: () => import('./locales/pt.json'),
  de: () => import('./locales/de.json'),
  it: () => import('./locales/it.json'),
};

const ensureLocaleLoaded = async (langCode: string) => {
  if (i18n.hasResourceBundle(langCode, 'translation')) return;
  const loader = localeLoaders[langCode];
  if (!loader) return;
  const mod = await loader();
  const data = (mod as { default?: object }).default ?? mod;
  i18n.addResourceBundle(langCode, 'translation', data, true, true);
};

const detectBrowserLanguage = (): string => {
  if (typeof navigator !== 'undefined') {
    const browserLang = navigator.language?.split('-')[0];
    if (browserLang && LANGUAGES.some((l) => l.code === browserLang)) {
      return browserLang;
    }
  }
  return 'fr';
};

export const loadSavedLanguage = async (): Promise<string> => {
  if (typeof window === 'undefined') return detectBrowserLanguage();
  try {
    const savedLang = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLang && LANGUAGES.some((l) => l.code === savedLang)) {
      return savedLang;
    }
  } catch (e) {
    console.error('Error loading saved language:', e);
  }
  return detectBrowserLanguage();
};

export const saveLanguage = async (langCode: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, langCode);
  } catch (e) {
    console.error('Error saving language:', e);
  }
};

export const changeLanguage = async (langCode: string): Promise<void> => {
  await ensureLocaleLoaded(langCode);
  await i18n.changeLanguage(langCode);
  await saveLanguage(langCode);
};

export const getCurrentLanguage = (): string => {
  return i18n.language || 'fr';
};

export const getCurrentLanguageInfo = () => {
  const currentLang = getCurrentLanguage();
  return LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

if (typeof window !== 'undefined') {
  (async () => {
    const savedLang = await loadSavedLanguage();
    if (savedLang !== i18n.language) {
      await ensureLocaleLoaded(savedLang);
      await i18n.changeLanguage(savedLang);
    }
  })();
}

export default i18n;
