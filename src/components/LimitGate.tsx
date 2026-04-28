'use client';

import React from 'react';
import { useSubscription } from '../hooks/useSubscription';

interface LimitGateProps {
  children: React.ReactNode;
  type: 'products' | 'users';
  fallback?: React.ReactNode;
}

export const LimitGate: React.FC<LimitGateProps> = ({ 
  children, 
  type, 
  fallback 
}) => {
  const { checkLimit, isLoading } = useSubscription();

  if (isLoading) return null;

  const { isReached } = checkLimit(type);

  if (isReached) {
    return <>{fallback || null}</>;
  }

  return <>{children}</>;
};
