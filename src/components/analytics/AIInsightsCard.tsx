'use client';

import React from 'react';
import { useGetAISummaryQuery } from '@/store/api/analyticsApi';
import { Sparkles, Loader2, AlertCircle, TrendingUp, Zap, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AIInsightsCardProps {
  storeId: string;
}

export const AIInsightsCard: React.FC<AIInsightsCardProps> = ({ storeId }) => {
  const { data, isLoading, error } = useGetAISummaryQuery({ storeId });

  if (isLoading) {
    return (
      <div className="bg-slate-900/40 border border-border/60 rounded-[2rem] p-8 backdrop-blur-xl animate-pulse flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl border border-amber-500/20" />
          <div className="h-6 w-48 bg-slate-800 rounded-lg" />
        </div>
        <div className="space-y-4">
          <div className="h-4 w-full bg-slate-800/50 rounded-full" />
          <div className="h-4 w-5/6 bg-slate-800/50 rounded-full" />
          <div className="h-4 w-4/6 bg-slate-800/50 rounded-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-500/5 border border-rose-500/20 rounded-[2rem] p-8 backdrop-blur-xl flex items-center gap-4">
        <AlertCircle className="text-rose-500 w-8 h-8" />
        <div>
          <h3 className="text-rose-500 font-bold uppercase tracking-widest text-xs">Error Loading AI</h3>
          <p className="text-muted-foreground text-sm">Could not retrieve industrial intelligence data.</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-900/60 to-slate-900/20 border border-amber-500/20 rounded-[2rem] p-6 md:p-10 backdrop-blur-3xl relative overflow-hidden group shadow-2xl shadow-black/40"
    >
      {/* Background Industrial Grid */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none industrial-grid" />
      
      {/* Glow Effect */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full group-hover:bg-amber-500/20 transition-all duration-1000" />
      
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-amber-500/10 rounded-[1.25rem] border border-amber-500/30 shadow-inner group-hover:scale-110 transition-transform duration-500">
              <Sparkles size={24} className="text-amber-500 animate-pulse" />
            </div>
            <div>
              <h3 className="font-space font-black text-foreground text-lg md:text-xl uppercase tracking-tight">AI Хулосаи Тиҷорат</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-amber-500 rounded-full" />
                <span className="text-[10px] font-black text-amber-500/60 uppercase tracking-[0.3em]">Industrial Engine v2.0</span>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-900/50 border border-border/50 rounded-full">
            <Zap size={14} className="text-amber-500" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time Analysis</span>
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500/50 via-amber-500/20 to-transparent rounded-full" />
          <p className="text-slate-300 text-base md:text-lg leading-relaxed font-medium pl-2 italic">
            "{data?.summary}"
          </p>
        </div>
        
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-white/5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <TrendingUp size={12} />
              Active Optimization
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
             Generatred at: {new Date(data?.generatedAt || '').toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Decorative Corners */}
      <div className="absolute top-0 left-0 w-16 h-16 border-t border-l border-amber-500/20 rounded-tl-[2rem] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-b border-r border-amber-500/20 rounded-br-[2rem] pointer-events-none" />
    </motion.div>
  );
};
