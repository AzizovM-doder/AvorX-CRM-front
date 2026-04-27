import { useGetCurrentSubscriptionQuery, SubscriptionTier } from '../store/api/subscriptionApi';
import { useMemo } from 'react';

const TIER_ORDER: Record<SubscriptionTier, number> = {
  [SubscriptionTier.FREE]: 0,
  [SubscriptionTier.LITE]: 1,
  [SubscriptionTier.LITE_PLUS]: 2,
  [SubscriptionTier.PRO]: 3,
  [SubscriptionTier.MAX]: 4,
};

export const useSubscription = () => {
  const { data, isLoading, error } = useGetCurrentSubscriptionQuery();

  const currentTier = data?.subscription?.tier || SubscriptionTier.FREE;

  const isAtLeast = useMemo(() => (requiredTier: SubscriptionTier) => {
    return TIER_ORDER[currentTier] >= TIER_ORDER[requiredTier];
  }, [currentTier]);

  const isFeatureEnabled = useMemo(() => (featureName: string) => {
    return data?.features.some(f => f.feature === featureName && f.enabled) || false;
  }, [data?.features]);

  return {
    subscription: data?.subscription,
    features: data?.features,
    currentTier,
    isLoading,
    error,
    isAtLeast,
    isFeatureEnabled,
  };
};
