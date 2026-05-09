'use client';

import { 
  TrendingUp, 
  Users, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight,
  Wallet,
  Activity,
  Search
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetPlatformStatsQuery } from '@/store/api/superadminApi';
import { 
  useGetAnalyticsSummaryQuery,
  useGetAnalyticsTrendsQuery,
  useGetManagedStoresSummaryQuery,
  useGetDashboardStatsQuery
} from '@/store/api/analyticsApi';
import { UsageOverview } from '@/components/UsageOverview';
import { StoreSelector } from '@/components/dashboard/StoreSelector';
import { Link } from '@/i18n/navigation';
import { useGetCurrentSubscriptionQuery } from '@/store/api/subscriptionApi';
import { Lock } from 'lucide-react';
import { Loading } from '@/components/ui/Loading';
import { useTranslations } from 'next-intl';

function StatCard({ title, value, trend, trendUp, icon: Icon, color, loading }: any) {
  const colorMap: any = {
    amber: 'text-amber-500 bg-amber-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
    emerald: 'text-emerald-500 bg-emerald-500/10',
    purple: 'text-purple-500 bg-purple-500/10',
  };

  return (
    <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-sm hover:border-amber-500/30 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorMap[color]} group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}
        </div>
      </div>
      <div className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">{title}</div>
      {loading ? (
        <div className="h-9 w-24 bg-muted animate-pulse rounded mt-1" />
      ) : (
        <div className="text-3xl font-space font-bold text-foreground mt-1">{value}</div>
      )}
    </div>
  );
}

export function DashboardClient() {
  const { user } = useSelector((state: RootState) => state.auth);
  const t = useTranslations('dashboard');
  const tCommon = useTranslations('common');
  const [mounted, setMounted] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  
  const { data: platformStats } = useGetPlatformStatsQuery(undefined, {
    skip: user?.role !== 'SUPERADMIN' || !mounted,
  });

  const { data: subscriptionData } = useGetCurrentSubscriptionQuery(undefined, {
    skip: !mounted,
  });
  
  const isFreePlan = subscriptionData?.subscription?.tier === 'FREE';

  const { data: summary, isLoading: summaryLoading } = useGetAnalyticsSummaryQuery({
    storeId: selectedStoreId || undefined,
  }, { skip: !mounted });

  const { data: trends, isLoading: trendsLoading } = useGetAnalyticsTrendsQuery({
    storeId: selectedStoreId || undefined,
    limit: 12,
  }, { skip: !mounted });
  
  const { data: dashboardStats, isLoading: statsLoading } = useGetDashboardStatsQuery({
    storeId: selectedStoreId!,
  }, { skip: !mounted || !selectedStoreId });

  const { data: managedStores } = useGetManagedStoresSummaryQuery(undefined, {
    skip: user?.role !== 'MANAGER' || selectedStoreId !== null || !mounted,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Loading fullScreen={false} text={t('preparing')} />;
  }

  const revenueValue = selectedStoreId 
    ? (dashboardStats?.revenueToday || 0) 
    : (managedStores?.reduce((acc, s) => acc + s.revenueToday, 0) || summary?.totalRevenue || 0);

  const transactionValue = selectedStoreId
    ? (dashboardStats?.transactionsToday || 0)
    : (managedStores?.reduce((acc, s) => acc + s.transactionsToday, 0) || summary?.transactionCount || 0);

  const lowStockValue = selectedStoreId
    ? (dashboardStats?.lowStockCount || 0)
    : (managedStores?.reduce((acc, s) => acc + s.lowStockCount, 0) || 0);

  const cashBalance = selectedStoreId
    ? (dashboardStats?.cashBalance || 0)
    : (managedStores?.reduce((acc, s) => acc + (s as any).cashBalance || 0, 0) || 0); // ManagedStoresSummary might not have cashBalance yet

  return (
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-space font-bold text-foreground tracking-tight">
              {t('welcome')}, <span className="text-amber-500 underline decoration-amber-500/30 underline-offset-8">{user?.name || 'Admin'}</span>
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">{t('status')}</p>
          </div>
          
          {user?.role === 'MANAGER' && (
            <StoreSelector 
              selectedStoreId={selectedStoreId} 
              onSelect={setSelectedStoreId} 
            />
          )}
        </div>

        {/* Free Plan Banner */}
        {isFreePlan && user?.role === 'MANAGER' && (
          <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-sm animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                <Lock size={24} />
              </div>
              <div>
                <h3 className="font-space font-bold text-lg text-amber-500 tracking-tight">{t('planFree')}</h3>
                <p className="text-muted-foreground text-sm font-medium">{t('planLimited')}</p>
              </div>
            </div>
            <Link 
              href="/dashboard/subscriptions" 
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-colors whitespace-nowrap shadow-lg shadow-amber-500/20"
            >
              {t('upgradePlan')}
            </Link>
          </div>
        )}

        {/* Platform Stats (Only for SuperAdmin) */}
        {user?.role === 'SUPERADMIN' && platformStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top duration-700">
            <StatCard 
              title={t('totalStores')} 
              value={platformStats.stores} 
              trend="Platform" 
              trendUp={true} 
              icon={Wallet} 
              color="blue" 
            />
            <StatCard 
              title={t('platformUsers')} 
              value={platformStats.users} 
              trend="Global" 
              trendUp={true} 
              icon={Users} 
              color="emerald" 
            />
            <StatCard 
              title={t('totalSalesVolume')} 
              value={`${platformStats.totalVolume.toLocaleString()} TJS`} 
              trend="+Global" 
              trendUp={true} 
              icon={TrendingUp} 
              color="amber" 
            />
            <StatCard 
              title={t('globalTransactions')} 
              value={platformStats.transactions} 
              trend="Total" 
              trendUp={true} 
              icon={Activity} 
              color="purple" 
            />
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title={selectedStoreId ? t('storeSales') : t('totalSalesToday')} 
            value={`${revenueValue.toLocaleString()} TJS`} 
            trend="+12.5%" 
            trendUp={true} 
            icon={TrendingUp} 
            color="amber" 
            loading={summaryLoading}
          />
          <StatCard 
            title={t('transactionCount')} 
            value={transactionValue} 
            trend="+4.2%" 
            trendUp={true} 
            icon={Activity} 
            color="blue" 
            loading={summaryLoading}
          />
          <StatCard 
            title={t('newCustomers')} 
            value="12" 
            trend="-2.1%" 
            trendUp={false} 
            icon={Users} 
            color="emerald" 
          />
          <StatCard 
            title={t('lowStock')} 
            value={lowStockValue} 
            trend={t('warning')} 
            trendUp={lowStockValue > 0} 
            icon={Package} 
            color="purple" 
          />
        </div>

        {!selectedStoreId && user?.role === 'MANAGER' && managedStores && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {managedStores.map((store) => (
              <div key={store.id} className="bg-card/40 border border-border rounded-3xl p-6 backdrop-blur-sm hover:border-amber-500/30 transition-all group">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-space font-bold text-lg">{store.name}</h4>
                  <button 
                    onClick={() => setSelectedStoreId(store.id)}
                    className="p-2 bg-amber-500/10 text-amber-500 rounded-xl hover:bg-amber-500 hover:text-white transition-all"
                  >
                    <ArrowUpRight size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{t('revenue')}</div>
                    <div className="text-xl font-bold">{store.revenueToday.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{t('sellers')}</div>
                    <div className="text-xl font-bold">{store.sellerCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Chart Area */}
          <div className="flex-1 bg-card/40 border border-border rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden group min-w-0">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-space font-bold flex items-center gap-2">
                  <TrendingUp className="text-amber-500" />
                  {t('salesDynamics')}
                </h3>
              </div>
              <div className="h-[300px] flex items-end gap-4">
                {trendsLoading ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <Activity className="w-8 h-8 text-amber-500 animate-pulse" />
                  </div>
                ) : (
                  trends?.map((t, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                      <div 
                        className="w-full bg-amber-500/20 group-hover/bar:bg-amber-500/50 transition-all duration-500 rounded-t-lg relative"
                        style={{ height: `${(t.revenue / (Math.max(...trends.map(x => x.revenue)) || 1)) * 100}%` }}
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                          {t.revenue.toLocaleString()}
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">
                        {new Date(t.date).toLocaleDateString('tg', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  )) || <div className="text-muted-foreground text-sm">{t('noData')}</div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Quick Actions/Alerts */}
          <div className="w-full lg:w-[350px] space-y-6">
            <UsageOverview />

            <div className="bg-card/40 border border-border rounded-3xl p-6 backdrop-blur-sm">
              <h3 className="font-space font-bold mb-4 flex items-center gap-2">
                <Wallet className="text-emerald-500" />
                {t('cashState')}
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-background/50 border border-border rounded-2xl">
                  <div className="text-muted-foreground text-xs uppercase font-bold tracking-widest">{t('cashBalance')}</div>
                  <div className="text-2xl font-space font-bold text-emerald-400 mt-1">
                    {cashBalance.toLocaleString()} TJS
                  </div>
                </div>
                <div className="p-4 bg-background/50 border border-border rounded-2xl">
                  <div className="text-muted-foreground text-xs uppercase font-bold tracking-widest">{t('cardBalance')}</div>
                  <div className="text-2xl font-space font-bold text-blue-400 mt-1">
                    {(revenueValue * 0.4).toLocaleString()} TJS
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
