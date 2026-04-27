'use client';

import React from 'react';
import { useSubscription } from '../hooks/useSubscription';
import { SubscriptionTier } from '../store/api/subscriptionApi';

interface FeatureGateProps {
  children: React.ReactNode;
  tier?: SubscriptionTier;
  feature?: string;
  fallback?: React.ReactNode;
}

export const FeatureGate: React.FC<FeatureGateProps> = ({ 
  children, 
  tier, 
  feature, 
  fallback 
}) => {
  const { isAtLeast, isFeatureEnabled, isLoading } = useSubscription();

  if (isLoading) return null;

  let hasAccess = true;

  if (tier) {
    hasAccess = isAtLeast(tier);
  }

  if (feature && hasAccess) {
    hasAccess = isFeatureEnabled(feature);
  }

  if (!hasAccess) {
    return <>{fallback || null}</>;
  }

  return <>{children}</>;
};
