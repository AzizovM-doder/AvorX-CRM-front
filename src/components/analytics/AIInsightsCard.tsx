'use client';

import React from 'react';
import { useGetAISummaryQuery } from '@/store/api/analyticsApi';
import { Sparkles, Loader2, AlertCircle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface AIInsightsCardProps {
  storeId: string;
}

export const AIInsightsCard: React.FC<AIInsightsCardProps> = ({ storeId }) => {
  const { data, isLoading, error } = useGetAISummaryQuery({ storeId });

  if (isLoading) {
    return (
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-6 h-6 bg-amber-500/20 rounded-lg" />
          <div className="h-4 w-48 bg-slate-800 rounded-lg" />
        </div>
        <div className="space-y-3">
          <div className="h-3 w-full bg-slate-800/50 rounded-full" />
          <div className="h-3 w-4/5 bg-slate-800/50 rounded-full" />
        </div>
      </div>
    );
  }

  if (error) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl relative overflow-hidden group hover:border-amber-500/30 transition-colors"
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        <Sparkles size={100} className="text-amber-500" />
      </div>
      
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
          <Sparkles size={20} className="text-amber-500" />
        </div>
        <h3 className="font-space font-bold text-white uppercase tracking-tight">AI Хулосаи Тиҷорат</h3>
      </div>
      
      <p className="text-slate-300 text-sm leading-relaxed font-medium italic border-l-2 border-amber-500/30 pl-4 py-1">
        {data?.summary}
      </p>
      
      <div className="mt-6 flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
        <span className="flex items-center gap-2">
          <TrendingUp size={12} className="text-emerald-500" />
          AvorX Intelligence Engine
        </span>
        <span>{new Date(data?.generatedAt || '').toLocaleTimeString()}</span>
      </div>
    </motion.div>
  );
};
