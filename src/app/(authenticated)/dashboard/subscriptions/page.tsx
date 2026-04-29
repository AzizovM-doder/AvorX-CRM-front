'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  CreditCard, 
  Zap,
  CheckCircle2,
  Clock,
  LayoutDashboard
} from 'lucide-react';
import { useGetPlatformStatsQuery } from '@/store/api/superadminApi';

export default function SubscriptionsPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data: stats, isLoading } = useGetPlatformStatsQuery();

  if (!user || user.role !== 'SUPERADMIN') return null;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      <div>
        <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">Даромади Платформа</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">Системаи Молиявӣ / Идоракунӣ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-10 rounded-[2.5rem] bg-indigo-600/10 border border-indigo-500/20 backdrop-blur-sm relative overflow-hidden group">
          <Zap className="absolute -right-6 -bottom-6 w-40 h-40 text-indigo-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">MRR (Даромади Моҳона)</p>
          <h3 className="text-5xl font-black text-foreground tracking-tighter">12,450 сомонӣ</h3>
          <p className="text-indigo-400/60 text-[9px] mt-6 font-bold uppercase tracking-[0.1em]">Даромади такроршавандаи моҳона</p>
        </div>
        <div className="p-10 rounded-[2.5rem] bg-emerald-600/10 border border-emerald-500/20 backdrop-blur-sm relative overflow-hidden group">
          <CheckCircle2 className="absolute -right-6 -bottom-6 w-40 h-40 text-emerald-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">Мағозаҳои Фаъол</p>
          <h3 className="text-5xl font-black text-foreground tracking-tighter">{stats?.stores || 0}</h3>
          <p className="text-emerald-400/60 text-[9px] mt-6 font-bold uppercase tracking-[0.1em]">Мағозаҳое, ки даромад меоранд</p>
        </div>
        <div className="p-10 rounded-[2.5rem] bg-amber-600/10 border border-amber-500/20 backdrop-blur-sm relative overflow-hidden group">
          <Clock className="absolute -right-6 -bottom-6 w-40 h-40 text-amber-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-amber-400 uppercase tracking-[0.2em] mb-2">Дархостҳо</p>
          <h3 className="text-5xl font-black text-foreground tracking-tighter">04</h3>
          <p className="text-amber-400/60 text-[9px] mt-6 font-bold uppercase tracking-[0.1em]">Дархостҳо дар навбати тасдиқ</p>
        </div>
      </div>

      <div className="bg-muted/30 border border-border rounded-[3rem] p-20 text-center backdrop-blur-md border-dashed">
        <CreditCard className="w-20 h-20 text-muted-foreground mx-auto mb-8" />
        <h3 className="text-2xl font-black text-foreground tracking-tighter uppercase">Дафтари муфассал ба наздикӣ</h3>
        <p className="text-muted-foreground mt-4 max-w-lg mx-auto font-medium text-sm leading-relaxed">
          Системаи молиявии баландсуръат айни замон маълумоти таърихиро ҳамоҳанг мекунад. То он вақт аз бахши "Дархостҳои Обуна" истифода баред.
        </p>
        <button className="mt-10 px-10 py-4 bg-muted/30 border border-border rounded-2xl text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] hover:bg-muted/50 transition-all">
          Дидани ҳуҷҷатҳои молиявӣ
        </button>
      </div>
    </div>
  );
}
