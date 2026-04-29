'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const isPublicPath = pathname === '/login' || pathname === '/register';
    
    if (!isAuthenticated && !isPublicPath) {
      router.push('/login');
    } else if (isAuthenticated && user) {
      const isSeller = user.role === 'SELLER';
      const adminPaths = ['/dashboard/analytics', '/dashboard/reports', '/dashboard/audit', '/dashboard/promo'];
      const isTryingToAccessAdmin = adminPaths.some(path => pathname === path);
      
      if (isSeller && isTryingToAccessAdmin) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, user, pathname, router]);

  const isPublicPath = pathname === '/login' || pathname === '/register';

  // Prevent hydration mismatch: initially render children on server
  if (!mounted) return <>{children}</>;

  if (!isAuthenticated && !isPublicPath) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
}
