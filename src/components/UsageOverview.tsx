'use client';

import React from 'react';
import { useSubscription } from '../hooks/useSubscription';
import { Package, Users, Zap, AlertCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export const UsageOverview: React.FC = () => {
  const { checkLimit, currentTier, isLoading } = useSubscription();

  if (isLoading) return <div className="animate-pulse bg-muted/50 rounded-2xl h-48 w-full" />;

  const products = checkLimit('products');
  const users = checkLimit('users');

  const LimitItem = ({ 
    label, 
    status, 
    icon: Icon 
  }: { 
    label: string; 
    status: any; 
    icon: any 
  }) => {
    const isWarning = status.percent > 80;
    const isDanger = status.isReached;

    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Icon size={16} />
            <span>{label}</span>
          </div>
          <span className={`font-medium ${isDanger ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-foreground'}`}>
            {status.current} / {status.limit >= 1000000 ? '∞' : status.limit}
          </span>
        </div>
        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-500 ease-out rounded-full ${
              isDanger ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]' : 
              isWarning ? 'bg-amber-500' : 
              'bg-indigo-500'
            }`}
            style={{ width: `${status.percent}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden group bg-card/50 border border-border p-6 rounded-2xl backdrop-blur-xl">
      {/* Background Glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/10 blur-3xl rounded-full" />
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-foreground font-semibold flex items-center gap-2">
            Истифодаи нақша
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              {currentTier}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">Маҳдудиятҳои тарифи ҷорӣ</p>
        </div>
        <Zap className="text-indigo-400" size={20} />
      </div>

      <div className="space-y-6">
        <LimitItem label="Маҳсулот" status={products} icon={Package} />
        <LimitItem label="Корбарон" status={users} icon={Users} />
      </div>

      {(products.isReached || users.isReached) && (
        <div className="mt-6 flex items-start gap-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <p>Шумо ба лимит расидед. Барои илова кардани маҳсулот ё корбари нав тарифро нав кунед.</p>
        </div>
      )}

      <Link 
        href="/dashboard/subscriptions" 
        className="mt-6 block w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-center text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20"
      >
        Навсозии тариф
      </Link>
    </div>
  );
};
