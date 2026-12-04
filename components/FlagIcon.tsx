'use client';
import clsx from 'clsx';

export const LOCALE_FLAG_ISO: Record<'en' | 'fr' | 'es' | 'ar', string> = {
  en: 'gb',
  fr: 'fr',
  es: 'es',
  ar: 'sa',
};

interface FlagIconProps {
  /** ISO-3166-1 alpha-2 country code (e.g. 'US', 'FR', 'GB', 'SA', 'UN') */
  code: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_MAP = {
  xs: { cls: 'w-3.5 h-[10.5px]', w: 14, h: 11 },
  sm: { cls: 'w-4 h-3', w: 16, h: 12 },
  md: { cls: 'w-5 h-[15px]', w: 20, h: 15 },
} as const;

/**
 * Crisp cross-platform 4:3 SVG country flag rendered from local /public/flags/{cc}.svg.
 * Works identically on Windows, macOS, Linux, iOS, and Android (unlike Unicode flag emojis
 * which Windows desktop browsers fail to render as flags).
 */
export function FlagIcon({ code, alt = '', size = 'sm', className }: FlagIconProps) {
  const iso = (code || 'un').toLowerCase();
  const s = SIZE_MAP[size];
  return (
    <img
      src={`/flags/${iso}.svg`}
      alt={alt || iso.toUpperCase()}
      width={s.w}
      height={s.h}
      loading="lazy"
      decoding="async"
      className={clsx(
        s.cls,
        'inline-block shrink-0 rounded-[2px] object-cover ring-1 ring-white/20 shadow-sm select-none',
        className
      )}
    />
  );
}
