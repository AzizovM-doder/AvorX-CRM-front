'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

export function LandingStats() {
  const t = useTranslations('landing.stats');

  const stats = [
    { value: '100+', label: t('stores'), color: 'text-amber-500' },
    { value: '50k+', label: t('products'), color: 'text-indigo-500' },
    { value: '1M+', label: t('transactions'), color: 'text-emerald-500' }
  ];

  return (
    <section className="py-40 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="text-center space-y-4"
            >
              <h3 className={cn("text-7xl md:text-9xl font-space font-black tracking-tighter uppercase", stat.color)}>
                {stat.value}
              </h3>
              <p className="text-xl font-bold text-muted-foreground uppercase tracking-[0.4em]">{stat.label}</p>
              <div className="h-px w-20 bg-muted mx-auto" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
