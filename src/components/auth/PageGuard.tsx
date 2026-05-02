'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from '@/i18n/navigation';
import { useGetMyPermissionsQuery } from '@/store/api/usersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import NotFound from '@/app/not-found';
import { Loading } from '@/components/ui/Loading';

// Pages that are always accessible to authenticated users
const PUBLIC_DASHBOARD_PAGES = [
  '/dashboard',
  '/dashboard/settings',
];

export function PageGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.auth);
  const userRole = user?.role?.toUpperCase();
  const isPrivilegedRole = userRole === 'SUPERADMIN' || userRole === 'MANAGER';
  const { data: permissions, isLoading } = useGetMyPermissionsQuery(undefined, {
    skip: !user || isPrivilegedRole
  });
  const [mounted, setMounted] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    setMounted(true);
    // Immediate bypass for privileged roles (SuperAdmin/Manager)
    if (isPrivilegedRole) {
      setIsAuthorized(true);
      return;
    }

    if (isLoading || !user) return;

    // Check if current path is allowed
    const isPublic = PUBLIC_DASHBOARD_PAGES.includes(pathname);
    const isAllowed = permissions?.pages.some(p => pathname.startsWith(p));
    
    const authorized = isPublic || isAllowed || false;
    
    setIsAuthorized(authorized);
  }, [pathname, permissions, user, isLoading, isPrivilegedRole]);

  // Loading state for server and initial client render
  if (!mounted || isLoading || isAuthorized === null) {
    return <Loading text={!mounted ? 'Initializing...' : 'Checking Permissions'} />;
  }

  // If Privileged, we always render children
  if (isPrivilegedRole) {
    return <>{children}</>;
  }

  if (isAuthorized === false) {
    return <NotFound />;
  }

  return <>{children}</>;
}
