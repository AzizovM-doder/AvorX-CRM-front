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

  return (
    <div className="flex items-center gap-1 px-3 py-2">
      <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="flex gap-1 ml-1">
        {locales.map((locale) => (
          <button
            key={locale}
            onClick={() => handleChange(locale)}
            className={cn(
              'text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg transition-all',
              current === locale
                ? 'bg-amber-500/10 text-amber-400'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            {locale.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
