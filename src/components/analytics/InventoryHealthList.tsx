'use client';

import React from 'react';
import { useGetAIInventoryHealthQuery } from '@/store/api/analyticsApi';
import { AlertTriangle, TrendingDown, Package, CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface InventoryHealthListProps {
  storeId: string;
}

export const InventoryHealthList: React.FC<InventoryHealthListProps> = ({ storeId }) => {
  const { data: insights, isLoading } = useGetAIInventoryHealthQuery({ storeId });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map(i => (
          <div key={i} className="h-20 bg-card/40 border border-border rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-muted-foreground bg-background/50 rounded-3xl border border-dashed border-border">
        <CheckCircle size={32} className="mb-3 text-emerald-500 opacity-50" />
        <p className="text-sm font-space font-bold uppercase tracking-widest text-foreground">Анбор дар ҳолати хуб</p>
        <p className="text-[10px] uppercase font-black text-muted-foreground mt-1">Ягон хатари тамомшавӣ ёфт нашуд</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
        <AlertTriangle size={14} className="text-amber-500" />
        Пешгӯии тамомшавии мол
      </h3>
      {insights.map((item, index) => (
        <motion.div 
          key={item.productId}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`p-4 rounded-2xl border backdrop-blur-xl flex items-center justify-between transition-all group ${
            item.status === 'CRITICAL' 
              ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
              : 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-xl ${
              item.status === 'CRITICAL' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
            }`}>
              <Package size={20} />
            </div>
            <div>
              <h4 className="font-bold text-foreground text-sm">{item.name}</h4>
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-0.5 tracking-wider">
                Бақия: <span className="text-foreground">{item.currentStock}</span> | 
                Суръат: <span className="text-foreground">{item.dailyVelocity}/рӯз</span>
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`text-xl font-space font-black ${
              item.status === 'CRITICAL' ? 'text-red-500' : 'text-amber-500'
            }`}>
              {item.daysRemaining} <span className="text-[10px] font-bold uppercase">рӯз</span>
            </div>
            <p className="text-[9px] uppercase font-black text-muted-foreground tracking-tighter">Вақти эҳтимолӣ</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
