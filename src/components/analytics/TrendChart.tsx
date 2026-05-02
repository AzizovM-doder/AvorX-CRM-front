'use client';

import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { motion } from 'framer-motion';

import { SalesTrend } from '@/store/api/analyticsApi';

interface TrendChartProps {
  data: SalesTrend[];
  title: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 backdrop-blur-xl border border-amber-500/30 p-4 rounded-2xl shadow-2xl">
        <p className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest mb-1">
          {new Date(label).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
        <p className="text-xl font-space font-black text-white">
          {payload[0].value.toLocaleString()} <span className="text-xs text-amber-500/80">TJS</span>
        </p>
      </div>
    );
  }
  return null;
};

export const TrendChart: React.FC<TrendChartProps> = ({ data, title }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 md:p-8 bg-slate-900/40 border border-border/60 rounded-[2rem] md:rounded-[2.5rem] backdrop-blur-md overflow-hidden flex flex-col min-h-[400px] shadow-2xl shadow-black/20 group"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h3 className="text-lg md:text-xl font-space font-bold text-foreground flex items-center gap-2">
            <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            {title}
          </h3>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mt-1 opacity-60">
            Real-time revenue stream analysis
          </p>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[10px] font-black text-amber-500 uppercase tracking-widest">
            30 Days
          </div>
        </div>
      </div>

      <div className="flex-1 w-full h-[300px] mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="4 4" 
              vertical={false} 
              stroke="#ffffff" 
              opacity={0.05} 
            />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }}
              tickFormatter={(str) => new Date(str).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }}
              tickFormatter={(val) => val > 1000 ? `${(val/1000).toFixed(1)}k` : val}
              dx={-10}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#f59e0b" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Industrial Accent */}
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <div className="w-12 h-12 border-t-2 border-r-2 border-amber-500 rounded-tr-xl" />
      </div>
    </motion.div>
  );
};
