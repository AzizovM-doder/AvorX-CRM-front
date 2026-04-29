import React from 'react';
import { SubscriptionTier } from '../store/api/subscriptionApi';
import { Check } from 'lucide-react';

interface PlanCardProps {
  tier: SubscriptionTier;
  price: string;
  features: string[];
  isCurrent?: boolean;
  onUpgrade?: (tier: SubscriptionTier) => void;
  isLoading?: boolean;
}

export const PlanCard: React.FC<PlanCardProps> = ({ 
  tier, 
  price, 
  features, 
  isCurrent, 
  onUpgrade,
  isLoading 
}) => {
  const isPremium = tier === SubscriptionTier.PRO || tier === SubscriptionTier.MAX;

  return (
    <div className={`relative flex flex-col p-6 rounded-2xl border ${
      isCurrent 
        ? 'border-amber-500 bg-amber-500/5' 
        : 'border-border bg-card/50 hover:border-border transition-colors'
    }`}>
      {isCurrent && (
        <span className="absolute -top-3 left-6 px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
          Нақшаи ҷорӣ
        </span>
      )}

      <div className="mb-8">
        <h3 className="text-xl font-bold font-space-grotesk text-foreground">{tier}</h3>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-4xl font-extrabold tracking-tight text-foreground">{price}</span>
          <span className="text-sm font-semibold leading-6 text-muted-foreground">/моҳ</span>
        </div>
      </div>

      <ul className="flex-1 space-y-3 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
            <Check className="h-5 w-5 text-amber-500 shrink-0" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => onUpgrade?.(tier)}
        disabled={isCurrent || isLoading}
        className={`w-full py-3 px-4 rounded-xl font-bold transition-all ${
          isCurrent 
            ? 'bg-muted text-muted-foreground cursor-default' 
            : isPremium
              ? 'bg-amber-500 text-white hover:bg-amber-400 active:scale-95 shadow-lg shadow-amber-500/20'
              : 'bg-slate-100 text-slate-900 hover:bg-white active:scale-95'
        }`}
      >
        {isCurrent ? 'Фаъол аст' : 'Гузариш'}
      </button>
    </div>
  );
};
