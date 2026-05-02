'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Globe, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function LandingNavbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  const locales = [
    { code: 'tj', label: 'TJ' },
    { code: 'ru', label: 'RU' },
    { code: 'en', label: 'EN' }
  ];

  const currentLocale = pathname.split('/')[1] || 'tj';

  const switchLocale = (locale: string) => {
    const segments = pathname.split('/');
    segments[1] = locale;
    router.push(segments.join('/'));
  };

  if (!mounted) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] px-6 py-6">
      <div className="max-w-7xl mx-auto px-6 h-20 rounded-[2.5rem] border border-white/5 bg-background/50 backdrop-blur-xl flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 relative">
            <Image src="/AvorX-icon.png" alt="Logo" fill className="object-contain" />
          </div>
          <span className="text-xl font-space font-black text-foreground tracking-tighter uppercase hidden md:block">AvorX CRM</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Toggle */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-1">
            {locales.map((loc) => (
              <button
                key={loc.code}
                onClick={() => switchLocale(loc.code)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-[10px] font-black transition-all",
                  currentLocale === loc.code 
                    ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {loc.label}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-foreground hover:bg-white/10 transition-all"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <Link
            href="/login"
            className="px-8 h-12 flex items-center justify-center rounded-2xl bg-foreground text-background text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  );
}

// Helper to avoid class mismatch
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
