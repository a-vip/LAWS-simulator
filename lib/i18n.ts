'use client';
import { create } from 'zustand';
import { UI_DICTIONARIES, type UiKey } from './i18n/ui';

export type Locale = 'en' | 'fr' | 'es' | 'ar';
export type { UiKey };

export const LOCALE_META: Record<
  Locale,
  { label: string; native: string; dir: 'ltr' | 'rtl'; flagIso: string }
> = {
  en: { label: 'EN', native: 'English', dir: 'ltr', flagIso: 'gb' },
  fr: { label: 'FR', native: 'Français', dir: 'ltr', flagIso: 'fr' },
  es: { label: 'ES', native: 'Español', dir: 'ltr', flagIso: 'es' },
  ar: { label: 'AR', native: 'العربية', dir: 'rtl', flagIso: 'sa' },
};

const STORAGE_KEY = 'laws-sim-locale-v1';

function applyDocumentLocale(locale: Locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = LOCALE_META[locale].dir;
}

interface I18nStore {
  locale: Locale;
  initialized: boolean;
  setLocale: (l: Locale) => void;
  initFromClient: () => void;
}

export const useI18nStore = create<I18nStore>((set, get) => ({
  locale: 'en',
  initialized: false,
  setLocale: (locale) => {
    set({ locale, initialized: true });
    applyDocumentLocale(locale);
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch (_) {}
  },
  initFromClient: () => {
    if (get().initialized || typeof window === 'undefined') return;
    let next: Locale = 'en';
    const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (param === 'en' || param === 'fr' || param === 'es' || param === 'ar') {
      next = param;
    } else {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === 'en' || saved === 'fr' || saved === 'es' || saved === 'ar') {
          next = saved;
        }
      } catch (_) {}
    }
    set({ locale: next, initialized: true });
    applyDocumentLocale(next);
  },
}));

export function useLocale(): Locale {
  return useI18nStore((s) => s.locale);
}

const TRANSLATORS: Record<Locale, (key: UiKey | string) => string> = {
  en: (key) => UI_DICTIONARIES.en[key as UiKey] ?? key,
  fr: (key) => UI_DICTIONARIES.fr[key as UiKey] ?? UI_DICTIONARIES.en[key as UiKey] ?? key,
  es: (key) => UI_DICTIONARIES.es[key as UiKey] ?? UI_DICTIONARIES.en[key as UiKey] ?? key,
  ar: (key) => UI_DICTIONARIES.ar[key as UiKey] ?? UI_DICTIONARIES.en[key as UiKey] ?? key,
};

export function useT() {
  const locale = useI18nStore((s) => s.locale);
  return TRANSLATORS[locale] ?? TRANSLATORS.en;
}

/**
 * Official CLDR / UN localized country name for any of the 193 ISO-3166-1 alpha-2 codes
 * using the browser's built-in Intl.DisplayNames (falls back safely to English name).
 */
const regionDisplayCache: Partial<Record<Locale, Intl.DisplayNames>> = {};

export function getLocalizedCountryName(isoCode: string, fallbackName: string, locale: Locale): string {
  if (locale === 'en') return fallbackName;
  try {
    if (!regionDisplayCache[locale] && typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      regionDisplayCache[locale] = new Intl.DisplayNames([locale], { type: 'region' });
    }
    return regionDisplayCache[locale]?.of(isoCode.toUpperCase()) || fallbackName;
  } catch {
    return fallbackName;
  }
}
