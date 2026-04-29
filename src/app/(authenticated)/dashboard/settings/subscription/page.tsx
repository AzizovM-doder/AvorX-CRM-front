'use client';

import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { PlanCard } from '@/components/PlanCard';
import { SubscriptionTier, useActivateMockSubscriptionMutation } from '@/store/api/subscriptionApi';
import { toast } from 'sonner';

const PLANS = [
  {
    tier: SubscriptionTier.FREE,
    price: '0 TJS',
    features: ['1 Мағоза', '50 Маҳсулот', 'Ҳисоботи асосӣ'],
  },
  {
    tier: SubscriptionTier.LITE,
    price: '99 TJS',
    features: ['2 Мағоза', '500 Маҳсулот', 'Дастгирии почта'],
  },
  {
    tier: SubscriptionTier.PRO,
    price: '299 TJS',
    features: ['Мағозаҳои номаҳдуд', 'Маҳсулоти номаҳдуд', 'AI Аналитика'],
  },
  {
    tier: SubscriptionTier.MAX,
    price: '999 TJS',
    features: ['Ҳама функсияҳо', 'Дастгирии 24/7', 'Интегратсияи фармоишӣ'],
  },
];

export default function SubscriptionPage() {
  const { currentTier, subscription, isLoading } = useSubscription();
  const [activateMock, { isLoading: isUpgrading }] = useActivateMockSubscriptionMutation();

  const handleUpgrade = async (tier: SubscriptionTier) => {
    try {
      await activateMock({ tier, days: 30 }).unwrap();
      toast.success(`Шумо ба тарифи ${tier} гузаштед! ✅`);
    } catch (err) {
      toast.error('Хатогӣ ҳангоми навсозии тариф ❌');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold font-space-grotesk tracking-tight text-foreground sm:text-5xl">
          Тарофаҳои Хидматрасонӣ
        </h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Нақшаеро интихоб кунед, ки ба тиҷорати шумо мувофиқ бошад
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.tier}
            tier={plan.tier}
            price={plan.price}
            features={plan.features}
            isCurrent={currentTier === plan.tier}
            onUpgrade={handleUpgrade}
            isLoading={isUpgrading}
          />
        ))}
      </div>

      {subscription && (
        <div className="mt-16 p-8 rounded-2xl border border-border bg-card/30">
          <h2 className="text-2xl font-bold font-space-grotesk text-foreground mb-4">Маълумоти обуна</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Ҳолат</p>
              <p className="text-lg font-medium text-amber-500">
                {subscription.isActive ? 'Фаъол' : 'Ғайрифаъол'}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Оғоз</p>
              <p className="text-lg font-medium text-foreground">
                {new Date(subscription.startsAt).toLocaleDateString('tg-TJ')}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Анҷом</p>
              <p className="text-lg font-medium text-foreground">
                {new Date(subscription.endsAt).toLocaleDateString('tg-TJ')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
