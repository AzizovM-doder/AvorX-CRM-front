'use client';

import React from 'react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingHero } from '@/components/landing/LandingHero';
import { StackingFeatures } from '@/components/landing/StackingFeatures';
import { LandingStats } from '@/components/landing/LandingStats';
import { LandingPricing } from '@/components/landing/LandingPricing';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function LandingPageClient() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const tCta = useTranslations('landing.cta');
  const tFooter = useTranslations('landing.footer');

  return (
    <div className="relative min-h-screen bg-background selection:bg-amber-500/30 selection:text-amber-200">
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-amber-500 z-[110] origin-left"
        style={{ scaleX }}
      />

      <LandingNavbar />
      
      <main>
        <LandingHero />
        <LandingStats />
        <LandingPricing />
        <StackingFeatures />
        
        {/* Call to Action Bottom */}
        <section className="py-60 flex items-center justify-center">
          <div className="text-center space-y-10 px-6">
            <h2 className="text-6xl md:text-8xl font-space font-black text-foreground tracking-tighter uppercase leading-none">
              {tCta('title')} <span className="text-amber-500">{tCta('accent')}</span>
            </h2>
            <Link 
              href="/login"
              className="inline-block px-16 py-8 rounded-[2.5rem] bg-foreground text-background font-black uppercase tracking-[0.3em] text-lg hover:scale-110 active:scale-95 transition-all shadow-2xl"
            >
              {tCta('button')}
            </Link>
          </div>
        </section>
      </main>

      <footer className="py-20 border-t border-white/5 bg-background text-center">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em]">
          {tFooter('rights')}
        </p>
      </footer>
    </div>
  );
}
