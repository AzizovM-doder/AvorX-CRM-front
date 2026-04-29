'use client';

import { Provider } from 'react-redux';
import { store } from '../store';
import { NextIntlClientProvider } from 'next-intl';
import { ThemeProvider } from 'next-themes';

interface ProvidersProps {
  children: React.ReactNode;
  locale?: string;
  messages?: Record<string, unknown>;
}

export function Providers({ children, locale, messages }: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      storageKey="avorx-theme"
    >
      <NextIntlClientProvider locale={locale ?? 'tj'} messages={messages ?? {}}>
        <Provider store={store}>{children}</Provider>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}
