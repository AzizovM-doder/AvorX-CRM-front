'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Package, TrendingUp, Monitor, Zap, LayoutGrid } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  index: number;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  progress: any;
  range: [number, number];
  targetScale: number;
}

const FeatureCard = ({ index, title, description, icon: Icon, color, progress, range, targetScale }: FeatureCardProps) => {
  const scale = useTransform(progress, range, [1, targetScale]);
  
  return (
    <div className="h-screen flex items-center justify-center sticky top-0">
      <motion.div 
        style={{ 
          scale,
          top: `calc(10% + ${index * 25}px)`,
        }}
        className={cn(
          "relative w-full max-w-4xl h-[500px] rounded-[2.5rem] p-12 overflow-hidden border border-white/5 backdrop-blur-3xl shadow-2xl transition-all duration-500",
          color
        )}
      >
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Icon className="w-64 h-64" />
        </div>
        
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10">
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl md:text-5xl font-space font-black text-white tracking-tighter uppercase">{title}</h3>
              <p className="text-lg text-white/60 font-medium max-w-md leading-relaxed">{description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em]">AvorX Industrial Module 0{index + 1}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export function StackingFeatures() {
  const container = useRef(null);
  const t = useTranslations('landing.features');
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end']
  });

  const features = [
    {
      title: t('inventory.title'),
      description: t('inventory.desc'),
      icon: Package,
      color: 'bg-indigo-600/90 shadow-indigo-500/20'
    },
    {
      title: t('sales.title'),
      description: t('sales.desc'),
      icon: TrendingUp,
      color: 'bg-amber-600/90 shadow-amber-500/20'
    },
    {
      title: t('pos.title'),
      description: t('pos.desc'),
      icon: Monitor,
      color: 'bg-emerald-600/90 shadow-emerald-500/20'
    },
    {
      title: t('multiStore.title'),
      description: t('multiStore.desc'),
      icon: LayoutGrid,
      color: 'bg-rose-600/90 shadow-rose-500/20'
    }
  ];

  return (
    <div ref={container} className="relative mt-20">
      <div className="max-w-7xl mx-auto px-6 mb-20 text-center space-y-4">
        <motion.span 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]"
        >
          {t('title')}
        </motion.span>
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-space font-black text-foreground tracking-tighter uppercase"
        >
          {t('subtitle')}
        </motion.h2>
      </div>

      <div className="relative">
        {features.map((feature, i) => {
          const targetScale = 1 - ((features.length - i) * 0.05);
          return (
            <FeatureCard 
              key={i} 
              index={i} 
              {...feature} 
              progress={scrollYProgress} 
              range={[i * (1 / features.length), 1]}
              targetScale={targetScale}
            />
          );
        })}
      </div>
    </div>
  );
}
