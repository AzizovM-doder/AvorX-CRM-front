'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  Store, 
  Users, 
  TrendingUp, 
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  ShoppingCart,
  LayoutDashboard
} from 'lucide-react';
import { 
  useGetPlatformStatsQuery, 
  useGetRevenueAnalyticsQuery, 
  useGetTopStoresQuery 
} from '@/store/api/superadminApi';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

const MetricCard = ({ title, value, icon: Icon, trend, trendValue, isLoading }: any) => (
  <div className="group relative p-6 rounded-2xl bg-muted/50 border border-border hover:border-indigo-500/30 transition-all duration-500 hover:bg-muted/70">
    <div className="flex items-start justify-between">
      <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/10 group-hover:scale-110 transition-transform duration-500">
        <Icon className="w-6 h-6 text-indigo-400" />
      </div>
      {trendValue && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg",
          trend === 'up' ? "text-emerald-400 bg-emerald-400/10" : "text-rose-400 bg-rose-400/10"
        )}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trendValue}
        </div>
      )}
    </div>
    <div className="mt-6">
      <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">{title}</p>
      {isLoading ? (
        <div className="h-9 mt-1 flex items-center">
          <div className="h-6 w-24 bg-white/10 rounded animate-pulse" />
        </div>
      ) : (
        <h3 className="text-3xl font-bold text-foreground mt-1 tracking-tight">{value}</h3>
      )}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-4 rounded-xl shadow-2xl">
        <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        <p className="text-indigo-400 text-xl font-bold tracking-tight">
          {Number(payload[0].value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} сомонӣ
        </p>
      </div>
    );
  }
  return null;
};

export default function AdminOverviewPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data: stats, isLoading: statsLoading } = useGetPlatformStatsQuery();
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueAnalyticsQuery();
  const { data: topStores, isLoading: storesLoading } = useGetTopStoresQuery();

  if (!user || user.role !== 'SUPERADMIN') return null;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">НАЗОРАТИ УМУМИИ ПЛАТФОРМА</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">Панели Иҷроия / Администратор</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Шумораи Мағозаҳо" 
          value={stats?.stores || 0} 
          icon={Store} 
          isLoading={statsLoading}
        />
        <MetricCard 
          title="Корбарони Фаъол" 
          value={stats?.users || 0} 
          icon={Users} 
          isLoading={statsLoading}
        />
        <MetricCard 
          title="Ҳаҷми Умумӣ" 
          value={`${Number(stats?.totalVolume || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} сомонӣ`} 
          icon={TrendingUp} 
          isLoading={statsLoading}
        />
        <MetricCard 
          title="Амалиётҳо" 
          value={stats?.transactions || 0} 
          icon={ShoppingCart} 
          isLoading={statsLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-8 rounded-3xl bg-muted/30 border border-border flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-foreground tracking-tight">Таҳлили Даромад</h3>
            <div className="flex gap-2">
              {['30 Рӯз'].map(t => (
                <button key={t} className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/50">
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 min-h-[300px] w-full">
            {revenueLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            ) : revenueData && revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(val) => {
                      const d = new Date(val);
                      return `${d.getDate()}/${d.getMonth()+1}`;
                    }}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(val) => `${val > 1000 ? (val/1000).toFixed(1) + 'k' : val} сомонӣ`}
                    width={60}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#818cf8" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center border border-dashed border-border rounded-2xl bg-black/20">
                <span className="text-muted-foreground font-medium italic tracking-wide">No revenue data available</span>
              </div>
            )}
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-muted/30 border border-border flex flex-col">
          <h3 className="text-xl font-bold text-foreground tracking-tight mb-8">Мағозаҳои Пешсаф</h3>
          <div className="space-y-6 flex-1">
            {storesLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            ) : topStores && topStores.length > 0 ? (
              topStores.map((store: any, i: number) => (
                <div key={i} className="flex items-center gap-4 group cursor-pointer p-2 -m-2 rounded-xl hover:bg-muted/30 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-lg group-hover:scale-110 transition-transform">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground group-hover:text-indigo-400 transition-colors truncate">{store.name}</p>
                    <p className="text-xs text-muted-foreground">{store.transactions} амалиёт</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-emerald-400">{Number(store.revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} сомонӣ</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm text-center py-10">Мағозаҳо ёфт нашуданд</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
