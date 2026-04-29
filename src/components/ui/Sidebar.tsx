'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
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
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { useGetMyPermissionsQuery } from '@/store/api/usersApi';

// Navigation logic is explicitly rendered below with role-based access control
import { useEffect, useState } from 'react';

import { apiSlice } from '@/store/api/apiSlice';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);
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
        "group flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-300",
        isActive
          ? `${colorClass}/10 ${colorClass.replace('bg-', 'text-')} shadow-sm`
          : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
      )}
    >
      <div className="flex items-center gap-4">
        <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", isActive ? colorClass.replace('bg-', 'text-') : "text-slate-500")} />
        <span className="font-medium text-sm">{item.name}</span>
      </div>
      {isActive && <ChevronRight className="w-4 h-4" />}
    </Link>
  );

  const NavSkeleton = () => (
    <div className="px-3 py-2.5 flex items-center gap-4 animate-pulse">
      <div className="w-5 h-5 bg-slate-800 rounded-md" />
      <div className="h-4 bg-slate-800 rounded-md flex-1" />
    </div>
  );

  // If backend is unreachable or returns an error, hide the sidebar per user request
  if (isError) return null;

  return (
    <aside className="h-full w-64 bg-slate-950 border-r border-slate-800 flex flex-col overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10">
            <Image
              src="/AvorX-icon.png"
              alt="AvorX Icon"
              fill
              sizes="40px"
              className="object-contain"
            />
          </div>
          <div>
            {/* <h1 className="font-space font-bold text-xl tracking-tight text-white leading-none">AvorX</h1> */}
            <p className="text-[20px] text-slate-500 font-bold uppercase tracking-widest mt-1"> / CRM</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {mounted && (
          <>
            {/* Loading state skeletons */}
            {isLoading && (
              <div className="space-y-1">
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
                <NavSkeleton />
              </div>
            )}

            {!isLoading && (
              <>
                {/* Common Items */}
                <NavLink item={{ name: 'Дастгоҳ', href: '/dashboard', icon: LayoutDashboard }} isActive={pathname === '/dashboard'} colorClass="bg-amber-500" />
                
                {/* Dynamic Items based on Permissions */}
                {permissions?.pages.includes('/dashboard/pos') && (
                  <NavLink item={{ name: 'POS (Фурӯш)', href: '/dashboard/pos', icon: ShoppingCart }} isActive={pathname === '/dashboard/pos'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/customers') && (
                  <NavLink item={{ name: 'Мизоҷон', href: '/dashboard/customers', icon: Users }} isActive={pathname === '/dashboard/customers'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/inventory') && (
                  <NavLink item={{ name: 'Анбор', href: '/dashboard/inventory', icon: Package }} isActive={pathname === '/dashboard/inventory'} colorClass="bg-amber-500" />
                )}
                {permissions?.pages.includes('/dashboard/promo') && (
                  <NavLink item={{ name: 'Промокодҳо', href: '/dashboard/promo', icon: Ticket }} isActive={pathname === '/dashboard/promo'} colorClass="bg-emerald-500" />
                )}
                {permissions?.pages.includes('/dashboard/procurement') && (
                  <NavLink item={{ name: 'Таъминот', href: '/dashboard/procurement', icon: Truck }} isActive={pathname === '/dashboard/procurement'} colorClass="bg-blue-500" />
                )}
                {permissions?.pages.includes('/dashboard/ai-chat') && (
                  <NavLink item={{ name: 'AI Чат', href: '/dashboard/ai-chat', icon: Bot }} isActive={pathname === '/dashboard/ai-chat'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/analytics') && (
                  <NavLink item={{ name: 'Аналитика', href: '/dashboard/analytics', icon: BarChart3 }} isActive={pathname === '/dashboard/analytics'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/reports') && (
                  <NavLink item={{ name: 'Ҳисоботҳо', href: '/dashboard/reports', icon: FileText }} isActive={pathname === '/dashboard/reports'} colorClass="bg-purple-500" />
                )}
                {permissions?.pages.includes('/dashboard/users') && (
                  <NavLink item={{ name: 'Гурӯҳ', href: '/dashboard/users', icon: Users }} isActive={pathname === '/dashboard/users'} colorClass="bg-purple-500" />
                )}

                {/* Platform Admin Section */}
                {user?.role === 'SUPERADMIN' && (
                  <div className="pt-4 mt-4 border-t border-slate-900 space-y-1">
                    <p className="px-3 text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-2 ml-1">Администратори Платформа</p>
                    {permissions?.pages.includes('/dashboard/admin') && (
                      <NavLink item={{ name: 'Назорати Умумӣ', href: '/dashboard/admin', icon: LayoutDashboard }} isActive={pathname === '/dashboard/admin'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/stores') && (
                      <NavLink item={{ name: 'Идоракунии Мағозаҳо', href: '/dashboard/stores', icon: Store }} isActive={pathname === '/dashboard/stores'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/subscriptions') && (
                      <NavLink item={{ name: 'Обунаҳо ва Тарифҳо', href: '/dashboard/subscriptions', icon: CreditCard }} isActive={pathname === '/dashboard/subscriptions'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/audit') && (
                      <NavLink item={{ name: 'Таърихи Амалҳо', href: '/dashboard/audit', icon: ShieldCheck }} isActive={pathname === '/dashboard/audit'} colorClass="bg-indigo-500" />
                    )}
                    {permissions?.pages.includes('/dashboard/requests') && (
                      <NavLink item={{ name: 'Дархостҳои Обуна', href: '/dashboard/requests', icon: FileText }} isActive={pathname === '/dashboard/requests'} colorClass="bg-indigo-500" />
                    )}
                    <NavLink item={{ name: 'Ҳуқуқҳои дастрасӣ', href: '/dashboard/permissions', icon: ShieldAlert }} isActive={pathname === '/dashboard/permissions'} colorClass="bg-indigo-500" />
                  </div>
                )}

                {/* Settings is always visible for authenticated users */}
                <NavLink item={{ name: 'Танзимот', href: '/dashboard/settings', icon: Settings }} isActive={pathname === '/dashboard/settings'} colorClass="bg-slate-400" />
              </>
            )}
          </>
        )}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-900">
        <div className="flex items-center gap-3 px-3 py-3 bg-slate-900/50 rounded-2xl border border-slate-800/50 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-slate-700">
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[9px] text-slate-600 font-black uppercase tracking-[0.1em] leading-none mb-1">Орератор</div>
            <div className="text-xs font-bold text-white truncate">
              {mounted ? (
                `${user?.name || 'Бахтиёр'} (${user?.role === 'SUPERADMIN' ? 'Admin' : user?.role === 'MANAGER' ? 'Manager' : 'Seller'})`
              ) : '...'}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-3 text-slate-500 hover:text-red-400 hover:bg-red-400/5 rounded-2xl transition-all active:scale-[0.98]"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="font-bold text-xs uppercase tracking-widest">Хуруҷ</span>
        </button>
      </div>
    </aside>
  );
}
