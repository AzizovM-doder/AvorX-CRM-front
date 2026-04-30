import { useGetCurrentSubscriptionQuery, useGetLimitsStatusQuery, SubscriptionTier } from '../store/api/subscriptionApi';
import { useMemo } from 'react';

export const TIER_ORDER: Record<SubscriptionTier, number> = {
  [SubscriptionTier.FREE]: 0,
  [SubscriptionTier.LITE]: 1,
  [SubscriptionTier.LITE_PLUS]: 2,
  [SubscriptionTier.PRO]: 3,
  [SubscriptionTier.MAX]: 4,
};

export const useSubscription = () => {
  const { data, isLoading: subLoading, error: subError } = useGetCurrentSubscriptionQuery();
  const { data: limits, isLoading: limitsLoading } = useGetLimitsStatusQuery();

  const currentTier = data?.subscription?.tier || SubscriptionTier.FREE;

  const isAtLeast = useMemo(() => (requiredTier: SubscriptionTier) => {
    return TIER_ORDER[currentTier] >= TIER_ORDER[requiredTier];
  }, [currentTier]);

  const isFeatureEnabled = useMemo(() => (featureName: string) => {
    return data?.features.some(f => f.feature === featureName && f.enabled) || false;
  }, [data?.features]);

  const checkLimit = useMemo(() => (type: 'products' | 'users') => {
    if (!limits) return { isReached: false, current: 0, limit: 0 };
    const status = limits[type];
    return {
      isReached: status.current >= status.limit,
      current: status.current,
      limit: status.limit,
      percent: Math.min(100, Math.round((status.current / status.limit) * 100)),
    };
  }, [limits]);

  return {
    subscription: data?.subscription,
    features: data?.features,
    limits,
    currentTier,
    isLoading: subLoading || limitsLoading,
    error: subError,
    isAtLeast,
    isFeatureEnabled,
    checkLimit,
  };
};
