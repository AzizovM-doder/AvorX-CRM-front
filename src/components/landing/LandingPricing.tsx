'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Check, Zap, Factory, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LandingPricing() {
  const t = useTranslations('landing.pricing');

  const plans = [
    {
      id: 'starter',
      icon: Zap,
      color: 'from-amber-500/20 to-amber-500/5',
      borderColor: 'border-amber-500/20',
      iconColor: 'text-amber-500',
      features: ['inventory', 'pos', 'analytics']
    },
    {
      id: 'pro',
      icon: Factory,
      color: 'from-indigo-500/20 to-indigo-500/5',
      borderColor: 'border-indigo-500/20',
      iconColor: 'text-indigo-500',
      popular: true,
      features: ['inventory', 'pos', 'analytics', 'ai', 'multiStore']
    },
    {
      id: 'enterprise',
      icon: Landmark,
      color: 'from-emerald-500/20 to-emerald-500/5',
      borderColor: 'border-emerald-500/20',
      iconColor: 'text-emerald-500',
      features: ['inventory', 'pos', 'analytics', 'ai', 'multiStore', 'dedicated']
    }
  ];

  return (
    <section className="py-60 relative overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center space-y-4 mb-32">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]"
          >
            Capabilities & Costs
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-space font-black text-foreground tracking-tighter uppercase"
          >
            {t('title')}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-xl max-w-2xl mx-auto font-medium"
          >
            {t('subtitle')}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className={cn(
                "relative flex flex-col p-10 rounded-[2.5rem] border bg-gradient-to-br transition-all duration-500 group hover:scale-[1.02]",
                plan.borderColor,
                plan.color,
                plan.popular ? "scale-105 z-20 shadow-2xl shadow-indigo-500/10" : "scale-100 z-10"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest">
                  Most Popular
                </div>
              )}

              <div className="space-y-8 flex-1">
                <div className="flex items-start justify-between">
                  <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/10", plan.iconColor)}>
                    <plan.icon className="w-8 h-8" />
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">{t(`${plan.id}.name`)}</p>
                    <div className="flex items-baseline justify-end gap-1">
                      <span className="text-4xl font-space font-black text-foreground">{t(`${plan.id}.price`)}</span>
                      {plan.id !== 'enterprise' && <span className="text-xs font-bold text-muted-foreground uppercase">/mo</span>}
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground font-medium text-sm leading-relaxed min-h-[3rem]">
                  {t(`${plan.id}.desc`)}
                </p>

                <div className="h-px bg-white/5 w-full" />

                <ul className="space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <Check className="w-3 h-3 text-emerald-500" />
                      </div>
                      <span className="text-sm font-medium text-foreground/80">{t(`features.${feature}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button className={cn(
                "mt-12 w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all shadow-xl",
                plan.popular 
                  ? "bg-indigo-500 text-white hover:bg-indigo-400" 
                  : "bg-white/5 border border-white/10 text-foreground hover:bg-white/10"
              )}>
                Deploy Module
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
