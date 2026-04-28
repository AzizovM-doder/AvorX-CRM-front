'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '../ui/Sidebar';
import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetProfileQuery } from '@/store/api/authApi';
import { useDispatch } from 'react-redux';
import { updateUser } from '@/store/slices/authSlice';
import { usePathname, useRouter } from 'next/navigation';
import { useGetCurrentSubscriptionQuery } from '@/store/api/subscriptionApi';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  
  // Force sync profile on every dashboard load to prevent stale LocalStorage roles
  const { data: profile } = useGetProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 30000, // Sync every 30s
  });

  const { data: subData, isLoading: subLoading, isFetching: subFetching } = useGetCurrentSubscriptionQuery(undefined, {
    skip: !profile,
  });

  useEffect(() => {
    if (profile) {
      dispatch(updateUser(profile));
    }
  }, [profile, dispatch]);

  useEffect(() => {
    if (profile && !subLoading && !subFetching) {
      const isSuperAdmin = profile.role === 'SUPERADMIN';
      
      // console.log('[RedirectCheck]', { pathname, role: profile.role, isSuperAdmin });

      if (isSuperAdmin) {
        if (pathname === '/subscription-request') {
          router.push('/dashboard');
        }
        return; // SuperAdmin never gets restricted
      }

      // Only check subscription for regular users
      const hasActiveSub = subData?.subscription?.isActive && new Date(subData.subscription.endsAt) > new Date();
      
      if (!hasActiveSub && pathname !== '/subscription-request') {
        router.push('/subscription-request');
      }
      
      if (hasActiveSub && pathname === '/subscription-request') {
        router.push('/dashboard');
      }
    }
  }, [profile, subData, subLoading, subFetching, pathname, router]);

  return (
    <div className="h-screen bg-slate-950 flex flex-col md:flex-row overflow-hidden">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800 z-50 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8">
            <Image 
              src="/AvorX-icon.png" 
              alt="AvorX Icon" 
              fill 
              className="object-contain"
            />
          </div>
          <span className="font-space font-bold text-white tracking-tight text-lg">AvorX</span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-slate-400 hover:text-white"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-[70] transform transition-transform duration-300 ease-in-out 
        md:relative md:w-64 shrink-0 md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar onClose={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 md:p-8 relative overflow-y-auto overflow-x-hidden">
        {/* Background Ambient Glow */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
