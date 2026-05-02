import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'amber' | 'blue' | 'emerald' | 'purple' | 'rose';
}

export const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  color = 'amber' 
}) => {
  const colorMap = {
    amber: 'from-amber-500/10 to-transparent text-amber-500 border-amber-500/20',
    blue: 'from-blue-500/10 to-transparent text-blue-500 border-blue-500/20',
    emerald: 'from-emerald-500/10 to-transparent text-emerald-500 border-emerald-500/20',
    purple: 'from-purple-500/10 to-transparent text-purple-500 border-purple-500/20',
    rose: 'from-rose-500/10 to-transparent text-rose-500 border-rose-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={cn(
        "relative overflow-hidden p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border bg-gradient-to-br backdrop-blur-xl transition-all duration-300 group shadow-2xl shadow-black/10",
        colorMap[color as keyof typeof colorMap] || colorMap.amber
      )}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none industrial-grid" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3 md:mb-5">
          <div className={cn(
            "p-2 md:p-3 rounded-xl md:rounded-2xl border bg-slate-900/50 backdrop-blur-sm shadow-inner transition-transform group-hover:scale-110 duration-500",
            `border-${color}-500/20`
          )}>
            <Icon className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          {trend && (
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 md:px-2.5 md:py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-tighter border backdrop-blur-sm",
              trend.isPositive 
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
            )}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}%
            </div>
          )}
        </div>
        
        <div className="space-y-0.5 md:space-y-1">
          <h3 className="text-[9px] md:text-[11px] font-black text-slate-400/60 uppercase tracking-[0.2em] group-hover:text-slate-300 transition-colors">
            {title}
          </h3>
          <div className="text-xl md:text-3xl font-space font-black text-foreground tracking-tight truncate">
            {value}
          </div>
        </div>
      </div>

      {/* Industrial Accent Decoration */}
      <div className={cn(
        "absolute -right-8 -bottom-8 w-24 h-24 md:w-32 md:h-32 rounded-full blur-[40px] md:blur-[60px] opacity-10 group-hover:opacity-20 transition-opacity duration-700",
        `bg-${color}-500`
      )} />
      
      {/* Bottom Bar Accent */}
      <div className={cn(
        "absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500 bg-current opacity-30"
      )} />
    </motion.div>
  );
};
