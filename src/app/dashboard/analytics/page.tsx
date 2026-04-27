'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  useGetAnalyticsSummaryQuery, 
  useGetAnalyticsTrendsQuery,
  useGetTopProductsQuery,
  useGetSellerPerformanceQuery,
  useGetSystemOverviewQuery,
  TopProduct,
  SellerPerformance
} from '@/store/api/analyticsApi';
import { StatsCard } from '@/components/analytics/StatsCard';
import { TrendChart } from '@/components/analytics/TrendChart';
import { AIInsightsCard } from '@/components/analytics/AIInsightsCard';
import { InventoryHealthList } from '@/components/analytics/InventoryHealthList';
import { FeatureGate } from '@/components/FeatureGate';
import { DollarSign, ShoppingCart, Users, Package, ArrowUpRight, ArrowDownRight, Activity, Crown, Store, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnalyticsPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const storeId = user?.storeId;
  const isSuperAdmin = user?.role === 'SUPERADMIN';

  const { data: summary } = useGetAnalyticsSummaryQuery({}, { skip: !storeId });
  const { data: trends } = useGetAnalyticsTrendsQuery({}, { skip: !storeId });
  const { data: topProducts } = useGetTopProductsQuery({ limit: 5 }, { skip: !storeId });
  const { data: sellerPerformance } = useGetSellerPerformanceQuery(undefined, { skip: !storeId });
  const { data: systemOverview, isLoading: isSystemLoading } = useGetSystemOverviewQuery(
    undefined,
    { skip: !isSuperAdmin }
  );

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  // SuperAdmin without a storeId → show system-wide analytics
  if (isSuperAdmin && !storeId) {
    return (
      <DashboardLayout>
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
                <Crown className="text-amber-500 w-8 h-8" />
                Таҳлили Системавӣ
              </h1>
              <p className="text-slate-500 text-sm mt-1 font-medium uppercase tracking-widest">
                Enterprise Intelligence Dashboard · All Stores
              </p>
            </div>
          </div>

          {isSystemLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-28 bg-slate-900/40 border border-slate-800 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : systemOverview && (
            <>
              {/* System KPI cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Даромади умумӣ', value: `${systemOverview.totalRevenue.toLocaleString()} TJS`, icon: TrendingUp, color: 'text-emerald-400', bg: 'from-emerald-500/10 to-transparent border-emerald-500/20' },
                  { label: 'Ҳамаи фурӯшҳо', value: systemOverview.totalTransactions, icon: ShoppingCart, color: 'text-amber-400', bg: 'from-amber-500/10 to-transparent border-amber-500/20' },
                  { label: 'Корбарони фаъол', value: systemOverview.totalUsers, icon: Users, color: 'text-blue-400', bg: 'from-blue-500/10 to-transparent border-blue-500/20' },
                  { label: 'Мағозаҳо', value: systemOverview.topStores.length, icon: Store, color: 'text-purple-400', bg: 'from-purple-500/10 to-transparent border-purple-500/20' },
                ].map((s) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-6 rounded-3xl bg-gradient-to-br ${s.bg} border backdrop-blur-xl`}
                  >
                    <s.icon className={`w-6 h-6 ${s.color} mb-3`} />
                    <div className={`text-2xl font-space font-black ${s.color}`}>{s.value}</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{s.label}</div>
                  </motion.div>
                ))}
              </div>

              {/* Top stores table */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Беҳтарин мағозаҳо</span>
                  </div>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <th className="px-6 py-3">Мағоза</th>
                        <th className="px-6 py-3">Даромад</th>
                        <th className="px-6 py-3">Фурӯшҳо</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {systemOverview.topStores.map((store, i) => (
                        <tr key={store.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500 font-bold">#{i + 1}</span>
                              <span className="text-sm font-bold text-white">{store.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-space font-black text-emerald-400">{store.revenue.toLocaleString()} TJS</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-300">{store.transactions}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Top users */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Фаъолтарин корбарон</span>
                  </div>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <th className="px-6 py-3">Корбар</th>
                        <th className="px-6 py-3">Нақш</th>
                        <th className="px-6 py-3">Амалиётҳо</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {systemOverview.topUsers.map((u, i) => (
                        <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500 font-bold">#{i + 1}</span>
                              <span className="text-sm font-bold text-white">{u.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${
                              u.role === 'SUPERADMIN' ? 'bg-amber-500/20 text-amber-400' :
                              u.role === 'MANAGER' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-400'
                            }`}>{u.role}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-300">{u.transactions}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
              <Activity className="text-amber-500 w-8 h-8" />
              Таҳлили Тиҷорат
            </h1>
            <p className="text-slate-500 text-sm mt-1 font-medium uppercase tracking-widest">Industrial Intelligence Dashboard</p>
          </div>
          <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
            <div className="px-4 py-2 bg-amber-500 text-slate-950 rounded-lg text-xs font-black uppercase tracking-widest shadow-lg shadow-amber-500/20">
              30 РӮЗИ ОХИР
            </div>
          </div>
        </div>

        {!storeId ? (
          <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-3xl text-center">
            <h3 className="text-red-500 font-bold text-lg mb-2">МАҒОЗА ВОБАСТА НАШУДААСТ</h3>
            <p className="text-slate-500 text-sm">Барои дидани таҳлил, шумо бояд ба мағоза вобаста бошед.</p>
          </div>
        ) : (
          <>
            {/* AI Insights Bar */}
        <FeatureGate feature="AI_ANALYTICS">
          <AIInsightsCard storeId={storeId} />
        </FeatureGate>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Даромади умумӣ" 
            value={`${summary?.totalRevenue?.toLocaleString() || 0} с.`} 
            icon={DollarSign}
            color="amber"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard 
            title="Транзаксияҳо" 
            value={summary?.transactionCount || 0} 
            icon={ShoppingCart}
            color="amber"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard 
            title="Миёнаи чек" 
            value={`${summary?.avgOrderValue?.toFixed(2) || 0} с.`} 
            icon={Users}
            color="emerald"
            trend={{ value: 3, isPositive: false }}
          />
          <StatsCard 
            title="Операторони фаъол" 
            value={sellerPerformance?.length || 0} 
            icon={Package}
            color="amber"
          />
        </div>

        {/* Main Charts & Side AI Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <TrendChart data={trends || []} title="Revenue Trend" />
          </div>
          
          <div className="space-y-8">
            <FeatureGate feature="AI_ANALYTICS">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                <InventoryHealthList storeId={storeId} />
              </div>
            </FeatureGate>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6">Top Selling Products</h3>
              <div className="space-y-6">
                {topProducts?.map((product: TopProduct, index: number) => (
                  <div key={product.productId} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-sm font-bold text-slate-500 border border-slate-800">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-200">{product.name}</p>
                        <p className="text-[10px] text-slate-600 font-bold uppercase">{product.quantity} дона фурӯхта шуд</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">
                        {product.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Seller Performance Table */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-800">
            <h3 className="text-lg font-space font-bold text-white uppercase tracking-tight">Нишондиҳандаҳои Операторон</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/50">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Оператор</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Транзаксияҳо</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Даромад</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Миёнаи чек</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {sellerPerformance?.map((seller: SellerPerformance) => (
                  <tr key={seller.sellerId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 font-bold border border-amber-500/20">
                          {seller.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-200">{seller.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-300 font-mono font-bold">{seller.transactions}</td>
                    <td className="px-6 py-4 text-right text-white font-space font-bold">{seller.revenue.toLocaleString()} с.</td>
                    <td className="px-6 py-4 text-right text-amber-500 font-space font-bold">
                      {(seller.revenue / seller.transactions).toFixed(2)} с.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
