'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useGetMyPermissionsQuery } from '@/store/api/usersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import NotFound from '@/app/not-found';

// Pages that are always accessible to authenticated users
const PUBLIC_DASHBOARD_PAGES = [
  '/dashboard',
  '/dashboard/settings',
];

export function PageGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: permissions, isLoading } = useGetMyPermissionsQuery(undefined, {
    skip: !user
  });
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (isLoading) return;

    // If user is not logged in, let the main AuthGuard handle it
    if (!user) return;

    // Check if current path is allowed
    const isPublic = PUBLIC_DASHBOARD_PAGES.includes(pathname);
    const isAllowed = permissions?.pages.some(p => pathname.startsWith(p));
    
    // Special case for SuperAdmin accessing the permissions page itself
    const isPermissionsPage = pathname === '/dashboard/permissions' && user.role === 'SUPERADMIN';

    setIsAuthorized(isPublic || isAllowed || isPermissionsPage || false);
  }, [pathname, permissions, user, isLoading]);

  if (isLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <NotFound />;
  }

  return <>{children}</>;
}
