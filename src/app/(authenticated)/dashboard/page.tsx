'use client';

import { 
  TrendingUp, 
  Users, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight,
  Wallet,
  Activity
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetPlatformStatsQuery } from '@/store/api/superadminApi';
import { UsageOverview } from '@/components/UsageOverview';

export default function Home() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);
  
  const { data: platformStats } = useGetPlatformStatsQuery(undefined, {
    skip: user?.role !== 'SUPERADMIN' || !mounted,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  return (
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-space font-bold text-foreground tracking-tight">
              Хуш омадед, <span className="text-amber-500 underline decoration-amber-500/30 underline-offset-8">{user?.name || 'Админ'}</span>
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">Ҳолати кунунии AvorX Industrial CRM дар маркази назорат.</p>
          </div>
          <div className="flex gap-2 bg-card/50 p-1 rounded-xl border border-border">
            <button className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-bold shadow-lg shadow-amber-500/20">ИМРӮЗ</button>
            <button className="px-4 py-2 text-muted-foreground hover:text-foreground rounded-lg text-sm font-medium transition-colors">ҲАФТА</button>
            <button className="px-4 py-2 text-muted-foreground hover:text-foreground rounded-lg text-sm font-medium transition-colors">МОҲ</button>
          </div>
        </div>

        {/* Platform Stats (Only for SuperAdmin) */}
        {user?.role === 'SUPERADMIN' && platformStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top duration-700">
            <StatCard 
              title="Мағозаҳои Умумӣ" 
              value={platformStats.stores} 
              trend="Platform" 
              trendUp={true} 
              icon={Wallet} 
              color="blue" 
            />
            <StatCard 
              title="Корбарони Платформа" 
              value={platformStats.users} 
              trend="Global" 
              trendUp={true} 
              icon={Users} 
              color="emerald" 
            />
            <StatCard 
              title="Ҳаҷми Умумии Фурӯш" 
              value={`${platformStats.totalVolume.toLocaleString()} сомонӣ`} 
              trend="+Глобалӣ" 
              trendUp={true} 
              icon={TrendingUp} 
              color="amber" 
            />
            <StatCard 
              title="Амалиётҳои Глобалӣ" 
              value={platformStats.transactions} 
              trend="Умумӣ" 
              trendUp={true} 
              icon={Activity} 
              color="purple" 
            />
          </div>
        )}

        {/* Stats Grid (Local Store Stats) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Фурӯши Имрӯза" 
            value="12,450 сомонӣ" 
            trend="+12.5%" 
            trendUp={true} 
            icon={TrendingUp} 
            color="amber" 
          />
          <StatCard 
            title="Миқдори Амалиёт" 
            value="48" 
            trend="+4.2%" 
            trendUp={true} 
            icon={Activity} 
            color="blue" 
          />
          <StatCard 
            title="Мизоҷони Нав" 
            value="12" 
            trend="-2.1%" 
            trendUp={false} 
            icon={Users} 
            color="emerald" 
          />
          <StatCard 
            title="Маҳсулоти Анбор" 
            value="1,240" 
            trend="+0.5%" 
            trendUp={true} 
            icon={Package} 
            color="purple" 
          />
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Main Chart Area */}
          <div className="col-span-8 bg-card/40 border border-border rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-space font-bold mb-6 flex items-center gap-2">
                <TrendingUp className="text-amber-500" />
                Динамикаи Фурӯш
              </h3>
              <div className="h-[300px] flex items-end gap-4">
                {[40, 65, 45, 90, 55, 75, 85, 60, 40, 95, 70, 80].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                    <div 
                      className="w-full bg-muted group-hover/bar:bg-amber-500/50 transition-all duration-500 rounded-t-lg relative"
                      style={{ height: `${h}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                        {h * 100}
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase">{['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Quick Actions/Alerts */}
          <div className="col-span-4 space-y-6">
            <UsageOverview />

            <div className="bg-card/40 border border-border rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="font-space font-bold mb-4 flex items-center gap-2">
                <Wallet className="text-emerald-500" />
                Ҳолати Касса
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-background/50 border border-border rounded-2xl">
                  <div className="text-muted-foreground text-xs uppercase font-bold tracking-widest">Баланси Нақдӣ</div>
                  <div className="text-2xl font-space font-bold text-emerald-400 mt-1">45,200 сомонӣ</div>
                </div>
                <div className="p-4 bg-background/50 border border-border rounded-2xl">
                  <div className="text-muted-foreground text-xs uppercase font-bold tracking-widest">Баланси Кортӣ</div>
                  <div className="text-2xl font-space font-bold text-blue-400 mt-1">128,450 сомонӣ</div>
                </div>
              </div>
            </div>

            <div className="bg-amber-500/5 border border-amber-500/20 rounded-3xl p-6">
              <h3 className="text-amber-500 font-bold mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Огоҳии Анбор
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                5 маҳсулот аз миқдори минималӣ камтар шудаанд. Лутфан анборро тафтиш кунед.
              </p>
              <button className="mt-4 w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 rounded-xl text-xs font-bold transition-all">
                ТАФТИШИ АНБОР
              </button>
            </div>
          </div>
        </div>
      </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon: Icon, color }: any) {
  const colorMap: any = {
    amber: 'text-amber-500 bg-amber-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
    emerald: 'text-emerald-500 bg-emerald-500/10',
    purple: 'text-purple-500 bg-purple-500/10',
  };

  return (
    <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-sm hover:border-border transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorMap[color]} group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}
        </div>
      </div>
      <div className="text-muted-foreground text-xs uppercase font-bold tracking-widest">{title}</div>
      <div className="text-3xl font-space font-bold text-foreground mt-1">{value}</div>
    </div>
  );
}
