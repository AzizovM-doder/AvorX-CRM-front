'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Loading } from '@/components/ui/Loading';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const publicPaths = ['/login', '/register', '/tj', '/ru', '/en', '/tj/', '/ru/', '/en/'];
    const isPublicPath = publicPaths.includes(pathname);
    
    if (isAuthenticated && isPublicPath) {
      router.push('/dashboard');
      return;
    }

    if (!isAuthenticated && !isPublicPath) {
      router.push('/login');
      return;
    }

    if (isAuthenticated && user) {
      const userRole = user.role?.toUpperCase();
      const isSeller = userRole === 'SELLER';
      const adminPaths = ['/dashboard/analytics', '/dashboard/reports', '/dashboard/audit', '/dashboard/promo'];
      const isTryingToAccessAdmin = adminPaths.some(path => pathname === path);
      
      if (isSeller && isTryingToAccessAdmin) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, user, pathname, router]);

  const publicPaths = ['/login', '/register', '/tj', '/ru', '/en', '/tj/', '/ru/', '/en/'];
  const isPublicPath = publicPaths.includes(pathname);

  // Prevent hydration mismatch: initially render children on server
  if (!mounted) return <>{children}</>;

  if (!isAuthenticated && !isPublicPath) {
    return <Loading text="Authenticating..." />;
  }

  return <>{children}</>;
}
