'use client';

import React from 'react';
import { useGetAIInventoryHealthQuery } from '@/store/api/analyticsApi';
import { AlertTriangle, TrendingDown, Package, CheckCircle, Loader2, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface InventoryHealthListProps {
  storeId: string;
}

export const InventoryHealthList: React.FC<InventoryHealthListProps> = ({ storeId }) => {
  const { data: insights, isLoading } = useGetAIInventoryHealthQuery({ storeId });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-slate-900/40 border border-border/40 rounded-[1.5rem] animate-pulse" />
        ))}
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-muted-foreground bg-slate-900/40 rounded-[2rem] border border-dashed border-border/50 backdrop-blur-xl">
        <div className="p-4 bg-emerald-500/10 rounded-full mb-4 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
          <CheckCircle size={32} className="text-emerald-500" />
        </div>
        <h3 className="text-sm font-space font-bold uppercase tracking-[0.2em] text-foreground">Анбор дар ҳолати хуб</h3>
        <p className="text-[10px] uppercase font-black text-muted-foreground mt-2 tracking-[0.1em] opacity-60 text-center max-w-[200px]">
          Системаи AI ягон хатари тамомшавии молро муайян накард
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xs md:text-sm font-black text-foreground uppercase tracking-[0.25em] flex items-center gap-3">
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            Пешгӯии Тамомшавӣ
          </h3>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mt-1 opacity-50">Industrial Predictive Analysis</p>
        </div>
      </div>

      <div className="space-y-4">
        {insights.map((item, index) => (
          <motion.div 
            key={item.productId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "p-5 rounded-[1.5rem] border backdrop-blur-xl flex items-center justify-between transition-all group relative overflow-hidden",
              item.status === 'CRITICAL' 
                ? 'bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40' 
                : 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'
            )}
          >
            {/* Side Indicator */}
            <div className={cn(
              "absolute left-0 top-0 bottom-0 w-1",
              item.status === 'CRITICAL' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
            )} />

            <div className="flex items-center gap-4 relative z-10">
              <div className={cn(
                "p-3 rounded-2xl border bg-slate-900/80 shadow-inner group-hover:scale-110 transition-transform duration-500",
                item.status === 'CRITICAL' ? 'text-rose-500 border-rose-500/20' : 'text-amber-500 border-amber-500/20'
              )}>
                {item.status === 'CRITICAL' ? <ShieldAlert size={20} /> : <Package size={20} />}
              </div>
              <div>
                <h4 className="font-space font-black text-foreground text-sm tracking-tight">{item.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">Бақия:</span>
                  <span className="text-[10px] font-black uppercase text-foreground">{item.currentStock}</span>
                  <span className="w-1 h-1 bg-border rounded-full" />
                  <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">Velocity:</span>
                  <span className="text-[10px] font-black uppercase text-foreground">{item.dailyVelocity}/рӯз</span>
                </div>
              </div>
            </div>
            
            <div className="text-right relative z-10">
              <div className={cn(
                "text-2xl font-space font-black tracking-tighter",
                item.status === 'CRITICAL' ? 'text-rose-500' : 'text-amber-500'
              )}>
                {item.daysRemaining}
                <span className="text-[9px] font-black uppercase ml-1 opacity-60">рӯз</span>
              </div>
              <p className="text-[8px] uppercase font-black text-muted-foreground tracking-[0.2em] opacity-40">EST. DEPLETION</p>
            </div>

            {/* Hover Background Glow */}
            <div className={cn(
              "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700",
              item.status === 'CRITICAL' ? 'bg-rose-500' : 'bg-amber-500'
            )} />
          </motion.div>
        ))}
      </div>

      <div className="mt-8 pt-8 border-t border-white/5">
        <div className="flex items-center gap-2 text-xs font-black text-muted-foreground uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity cursor-pointer">
          View Detailed Inventory Map
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </div>
  );
};
