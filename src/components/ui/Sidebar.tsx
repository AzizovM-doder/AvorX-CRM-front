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
  Truck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';

// Navigation logic is explicitly rendered below with role-based access control
import { useEffect, useState } from 'react';

import { apiSlice } from '@/store/api/apiSlice';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);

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

  return (
    <aside className="h-full w-64 bg-slate-950 border-r border-slate-800 flex flex-col overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10">
            <Image
              src="/AvorX-icon.png"
              alt="AvorX Icon"
              fill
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
        {/* AMBER: CORE (POS, Customers, History, Inventory) */}
        <NavLink item={{ name: 'Дастгоҳ', href: '/dashboard', icon: LayoutDashboard }} isActive={pathname === '/dashboard'} colorClass="bg-amber-500" />

        {mounted && (user?.role === 'SUPERADMIN' || user?.role === 'MANAGER' || user?.role === 'SELLER') && (
          <>
            <NavLink item={{ name: 'POS (Фурӯш)', href: '/dashboard/pos', icon: ShoppingCart }} isActive={pathname === '/dashboard/pos'} colorClass="bg-amber-500" />
            <NavLink item={{ name: 'Мизоҷон', href: '/dashboard/customers', icon: Users }} isActive={pathname === '/dashboard/customers'} colorClass="bg-amber-500" />
          </>
        )}

        <NavLink item={{ name: 'Таърих', href: '/dashboard/history', icon: History }} isActive={pathname === '/dashboard/history'} colorClass="bg-amber-500" />

        {mounted && (user?.role === 'SUPERADMIN' || user?.role === 'MANAGER') && (
          <NavLink item={{ name: 'Анбор', href: '/dashboard/inventory', icon: Package }} isActive={pathname === '/dashboard/inventory'} colorClass="bg-amber-500" />
        )}

        {/* EMERALD: SALES & PROMOTION */}
        {mounted && user?.role === 'SUPERADMIN' && (
          <NavLink item={{ name: 'Промокодҳо', href: '/dashboard/promo', icon: Ticket }} isActive={pathname === '/dashboard/promo'} colorClass="bg-emerald-500" />
        )}

        {/* BLUE: SUPPLY (Procurement) */}
        {mounted && user?.role === 'MANAGER' && (
          <NavLink item={{ name: 'Таъминот', href: '/dashboard/procurement', icon: Truck }} isActive={pathname === '/dashboard/procurement'} colorClass="bg-blue-500" />
        )}

        {/* PURPLE: INTEL & ANALYTICS */}
        {mounted && (user?.role === 'SUPERADMIN' || user?.role === 'MANAGER') && (
          <>
            <NavLink item={{ name: 'AI Чат', href: '/dashboard/ai-chat', icon: Bot }} isActive={pathname === '/dashboard/ai-chat'} colorClass="bg-purple-500" />
            <NavLink item={{ name: 'Аналитика', href: '/dashboard/analytics', icon: BarChart3 }} isActive={pathname === '/dashboard/analytics'} colorClass="bg-purple-500" />
            <NavLink item={{ name: 'Ҳисоботҳо', href: '/dashboard/reports', icon: FileText }} isActive={pathname === '/dashboard/reports'} colorClass="bg-purple-500" />
            <NavLink item={{ name: 'Гурӯҳ', href: '/dashboard/users', icon: Users }} isActive={pathname === '/dashboard/users'} colorClass="bg-purple-500" />
          </>
        )}

        {mounted && user?.role === 'SUPERADMIN' && (
          <NavLink item={{ name: 'Аудит', href: '/dashboard/audit', icon: ShieldAlert }} isActive={pathname === '/dashboard/audit'} colorClass="bg-purple-500" />
        )}

        {/* Settings - Neutral */}
        {mounted && (user?.role === 'SUPERADMIN' || user?.role === 'MANAGER') && (
          <NavLink item={{ name: 'Танзимот', href: '/dashboard/settings', icon: Settings }} isActive={pathname === '/dashboard/settings'} colorClass="bg-slate-700" />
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
