'use client';

import { Link, usePathname, useRouter } from '@/i18n/navigation';
import Image from 'next/image';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  History,
  LogOut,
  ChevronRight,
  Ticket,
  BarChart3,
  FileText,
  ShieldAlert,
  Settings,
  Bot,
  Truck,
  Store,
  CreditCard,
  ShieldCheck,
  RotateCcw,
  AlertTriangle,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { useGetMyPermissionsQuery } from '@/store/api/usersApi';

// Navigation logic is explicitly rendered below with role-based access control
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ThemeToggle } from './ThemeToggle';

import { apiSlice } from '@/store/api/apiSlice';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);
  const t = useTranslations('nav');
  const { data: permissions, isLoading, isError } = useGetMyPermissionsQuery(undefined, {
    skip: !user
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(apiSlice.util.resetApiState()); // Clear RTK Query cache
    router.push('/login');
  };

  const NavLink = ({ item, isActive, colorClass }: { item: any, isActive: boolean, colorClass: string }) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={onClose}
      className={cn(
        "group flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-300",
        isActive
          ? `${colorClass}/10 ${colorClass.replace('bg-', 'text-')} shadow-sm`
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
    >
      <div className="flex items-center gap-3">
        <item.icon className={cn("w-4.5 h-4.5 transition-transform duration-300 group-hover:scale-110", isActive ? colorClass.replace('bg-', 'text-') : "text-muted-foreground")} />
        <span className="font-medium text-[13px]">{item.name}</span>
      </div>
      {isActive && <ChevronRight className="w-4 h-4" />}
    </Link>
  );

  const NavSkeleton = () => (
    <div className="px-3 py-2 flex items-center gap-3 animate-pulse">
      <div className="w-4.5 h-4.5 bg-muted rounded-md" />
      <div className="h-4 bg-muted rounded-md flex-1" />
    </div>
  );

  // If backend is unreachable or returns an error, hide the sidebar per user request
  if (isError) return null;

  return (
    <aside className="h-full w-64 bg-background border-r border-border flex flex-col overflow-y-auto scrollbar-hide">
      <div className="p-6">
        <div className="flex items-center gap-4">
          <div className="relative w-10 h-10 shrink-0">
            <div className="absolute inset-0 bg-amber-500 blur-xl opacity-20 rounded-full animate-pulse" />
            <div className="relative bg-black rounded-xl p-2 h-full w-full flex items-center justify-center border border-border/50 shadow-xl shadow-amber-500/10">
              <Image
                src="/AvorX-icon.png"
                alt="AvorX"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] font-black text-foreground tracking-[0.2em] uppercase leading-none">AvorX</span>
            <span className="text-[10px] font-bold text-amber-500/80 tracking-[0.3em] uppercase mt-1 leading-none">Industrial CRM</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-0.5 mt-2">
        {mounted && (
          <>
            {/* Loading state skeletons */}
            {isLoading && (
              <div className="space-y-0.5">
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
              </div>
            )}

            {!isLoading && (
              <>
                {/* Home link for Managers and Superadmins */}
                {(user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
                  <NavLink item={{ name: t('home'), href: '/dashboard', icon: LayoutDashboard }} isActive={pathname === '/dashboard'} colorClass="bg-amber-500" />
                )}

                {/* All items driven by backend permissions */}
                {permissions?.pages.includes('/dashboard/pos') && (
                  <NavLink item={{ name: t('pos'), href: '/dashboard/pos', icon: ShoppingCart }} isActive={pathname === '/dashboard/pos'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/customers') && (
                  <NavLink item={{ name: t('customers'), href: '/dashboard/customers', icon: Users }} isActive={pathname === '/dashboard/customers'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/inventory') && (
                  <NavLink item={{ name: t('inventory'), href: '/dashboard/inventory', icon: Package }} isActive={pathname === '/dashboard/inventory'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/history') && (
                  <NavLink item={{ name: t('history'), href: '/dashboard/history', icon: History }} isActive={pathname === '/dashboard/history'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/returns') && (
                  <NavLink item={{ name: t('returns'), href: '/dashboard/returns', icon: RotateCcw }} isActive={pathname === '/dashboard/returns'} colorClass="bg-red-500" />
                )}
                {permissions?.pages.includes('/dashboard/defective') && (
                  <NavLink item={{ name: t('defective'), href: '/dashboard/defective', icon: AlertTriangle }} isActive={pathname === '/dashboard/defective'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/promo') && (
                  <NavLink item={{ name: t('promo'), href: '/dashboard/promo', icon: Ticket }} isActive={pathname === '/dashboard/promo'} colorClass="bg-emerald-500" />
                )}
                {permissions?.pages.includes('/dashboard/procurement') && (
                  <NavLink item={{ name: t('procurement'), href: '/dashboard/procurement', icon: Truck }} isActive={pathname === '/dashboard/procurement'} colorClass="bg-blue-500" />
                )}
                {permissions?.pages.includes('/dashboard/ai-chat') && (
                  <NavLink item={{ name: t('aiChat'), href: '/dashboard/ai-chat', icon: Bot }} isActive={pathname === '/dashboard/ai-chat'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/analytics') && (
                  <NavLink item={{ name: t('analytics'), href: '/dashboard/analytics', icon: BarChart3 }} isActive={pathname === '/dashboard/analytics'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/reports') && (
                  <NavLink item={{ name: t('reports'), href: '/dashboard/reports', icon: FileText }} isActive={pathname === '/dashboard/reports'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/users') && (
                  <NavLink item={{ name: t('users'), href: '/dashboard/users', icon: Users }} isActive={pathname === '/dashboard/users'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/subscriptions') && !permissions?.pages.includes('/dashboard/admin') && (
                  <NavLink item={{ name: t('subscriptions'), href: '/dashboard/subscriptions', icon: CreditCard }} isActive={pathname === '/dashboard/subscriptions'} colorClass="bg-amber-500" />
                )}

                {/* Platform Admin Section — shown only if user has platform pages */}
                {permissions?.pages.some((p: string) => ['/dashboard/admin', '/dashboard/stores', '/dashboard/audit', '/dashboard/requests', '/dashboard/permissions'].includes(p)) && (
                  <div className="pt-2 mt-2 border-t border-border space-y-0.5">
                    {permissions?.pages.includes('/dashboard/admin') && (
                      <NavLink item={{ name: t('adminOverview'), href: '/dashboard/admin', icon: LayoutDashboard }} isActive={pathname === '/dashboard/admin'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/stores') && (
                      <NavLink item={{ name: t('stores'), href: '/dashboard/stores', icon: Store }} isActive={pathname === '/dashboard/stores'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/subscriptions') && permissions?.pages.includes('/dashboard/admin') && (
                      <NavLink item={{ name: t('subscriptions'), href: '/dashboard/subscriptions', icon: CreditCard }} isActive={pathname === '/dashboard/subscriptions'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/audit') && (
                      <NavLink item={{ name: t('audit'), href: '/dashboard/audit', icon: ShieldCheck }} isActive={pathname === '/dashboard/audit'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/requests') && (
                      <NavLink item={{ name: t('requests'), href: '/dashboard/requests', icon: FileText }} isActive={pathname === '/dashboard/requests'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/permissions') && (
                      <NavLink item={{ name: t('permissions'), href: '/dashboard/permissions', icon: ShieldAlert }} isActive={pathname === '/dashboard/permissions'} colorClass="bg-indigo-500" />
                    )}
                  </div>
                )}

                {/* Settings — only if permitted */}
                {permissions?.pages.includes('/dashboard/settings') && (
                  <NavLink item={{ name: t('settings'), href: '/dashboard/settings', icon: Settings }} isActive={pathname === '/dashboard/settings'} colorClass="bg-slate-400" />
                )}
              </>
            )}
          </>
        )}
      </nav>

      <div className="p-3 mt-auto border-t border-border bg-background/50 backdrop-blur-md">
        <div className="mb-2">
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2.5 bg-card/50 rounded-xl border border-border mb-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-muted to-muted/80 flex items-center justify-center border border-border">
            <Users className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[8px] text-muted-foreground font-black uppercase tracking-[0.1em] mb-0.5">{t('operator')}</div>
            <div className="text-[11px] font-bold text-foreground truncate">
              {mounted ? (
                `${user?.name || 'Бахтиёр'} (${user?.role === 'SUPERADMIN' ? 'Admin' : user?.role === 'MANAGER' ? 'Manager' : 'Seller'})`
              ) : '...'}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-muted-foreground hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all active:scale-[0.98]"
        >
          <LogOut className="w-4 h-4" />
          <span className="font-bold text-[11px] uppercase tracking-widest">{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
}
