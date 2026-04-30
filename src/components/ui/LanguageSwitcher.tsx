'use client';

import { useLocale } from 'next-intl';
import { locales, type Locale } from '@/i18n/config';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

function setLocaleCookie(locale: string) {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LanguageSwitcher() {
  const current = useLocale() as Locale;

  const router = useRouter();

  const handleChange = (locale: Locale) => {
    setLocaleCookie(locale);
    router.refresh();
  };

  const localeNames: Record<Locale, string> = {
    tj: 'Тоҷикӣ',
    ru: 'Русский',
    en: 'English',
  };

  return (
    <div className="flex items-center gap-3">
      <Globe className="w-5 h-5 text-muted-foreground shrink-0" />
      <div className="flex gap-2">
        {locales.map((locale) => (
          <button
            key={locale}
            onClick={() => handleChange(locale)}
            className={cn(
              'text-sm font-bold px-4 py-2 rounded-xl transition-all border',
              current === locale
                ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20'
                : 'text-muted-foreground hover:text-foreground bg-card border-border hover:border-amber-500/30'
            )}
          >
            <span className="uppercase tracking-wider">{locale}</span>
            <span className="ml-2 text-xs opacity-80">{localeNames[locale]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
