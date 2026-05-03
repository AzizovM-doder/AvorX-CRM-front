'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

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
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity, 
  Crown, 
  Store, 
  TrendingUp, 
  LayoutGrid, 
  Calendar,
  Box,
  BarChart3,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Loading } from '@/components/ui/Loading';

import { StoreSelector } from '@/components/dashboard/StoreSelector';

export default function AnalyticsPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [selectedStoreId, setSelectedStoreId] = React.useState<string | null>(null);
  
  const isSuperAdmin = user?.role === 'SUPERADMIN';
  const isManager = user?.role === 'MANAGER';
  const storeId = (selectedStoreId || (user?.role === 'SELLER' ? user.storeId : undefined)) ?? undefined;

  const { data: summary, isLoading: isSummaryLoading } = useGetAnalyticsSummaryQuery({ storeId }, { skip: !user });
  const { data: trends } = useGetAnalyticsTrendsQuery({ storeId }, { skip: !storeId });
  const { data: topProducts } = useGetTopProductsQuery({ storeId, limit: 5 }, { skip: !storeId });
  const { data: sellerPerformance } = useGetSellerPerformanceQuery({ storeId }, { skip: !storeId });
  const { data: systemOverview, isLoading: isSystemLoading } = useGetSystemOverviewQuery(
    undefined,
    { skip: !isSuperAdmin }
  );

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return <Loading fullScreen={false} text="Loading Analytics..." />;
  }

  // Header Component for consistency
  const DashboardHeader = ({ title, subtitle, icon: Icon, color = "amber" }: any) => (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-xl bg-slate-900 border", `border-${color}-500/20 shadow-lg shadow-${color}-500/5`)}>
            <Icon className={cn("w-6 h-6", `text-${color}-500`)} />
          </div>
          <h1 className="text-3xl md:text-4xl font-space font-black text-foreground tracking-tight">
            {title}
          </h1>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-muted-foreground text-[10px] md:text-xs font-black uppercase tracking-[0.3em] flex items-center gap-2 pl-1">
            <span className={cn("w-1 h-1 rounded-full", `bg-${color}-500`)} />
            {subtitle}
          </p>
          {(isSuperAdmin || isManager) && (
            <StoreSelector 
              selectedStoreId={selectedStoreId} 
              onSelect={setSelectedStoreId} 
            />
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-3 bg-slate-900/50 backdrop-blur-xl border border-white/5 p-1.5 rounded-2xl">
        <div className="px-4 py-2 bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-amber-500/20 flex items-center gap-2">
          <Calendar size={14} />
          30 РӮЗИ ОХИР
        </div>
        <div className="hidden sm:flex px-4 py-2 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
          Custom
        </div>
      </div>
    </div>
  );

  // SuperAdmin without a storeId → show system-wide analytics
  if (isSuperAdmin && !storeId) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 space-y-10">
        <DashboardHeader 
          title="Таҳлили Системавӣ" 
          subtitle="Enterprise Intelligence Dashboard · All Stores" 
          icon={Crown} 
        />

        {isSystemLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-900/40 border border-white/5 rounded-[2rem] animate-pulse" />
            ))}
          </div>
        ) : systemOverview && (
          <div className="space-y-10">
            {/* System KPI cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[
                { label: 'Даромади умумӣ', value: `${systemOverview.totalRevenue.toLocaleString()} TJS`, icon: TrendingUp, color: 'emerald' as const },
                { label: 'Ҳамаи фурӯшҳо', value: systemOverview.totalTransactions, icon: ShoppingCart, color: 'amber' as const },
                { label: 'Корбарони фаъол', value: systemOverview.totalUsers, icon: Users, color: 'blue' as const },
                { label: 'Мағозаҳо', value: systemOverview.topStores.length, icon: Store, color: 'purple' as const },
              ].map((s, idx) => (
                <StatsCard 
                  key={s.label}
                  title={s.label}
                  value={s.value}
                  icon={s.icon}
                  color={s.color}
                />
              ))}
            </div>

            {/* Top Entities Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Top stores table */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-xl shadow-2xl shadow-black/20"
              >
                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <span className="text-xs font-black text-foreground uppercase tracking-widest">Беҳтарин мағозаҳо</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white/[0.02] text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        <th className="px-8 py-4">Мағоза</th>
                        <th className="px-8 py-4 text-right">Даромад</th>
                        <th className="px-8 py-4 text-right">Фурӯшҳо</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {systemOverview.topStores.map((store, i) => (
                        <tr key={store.id} className="group hover:bg-white/[0.02] transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <span className="text-xs text-slate-600 font-black font-space">0{i + 1}</span>
                              <span className="text-sm font-black text-foreground group-hover:text-amber-500 transition-colors">{store.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <span className="text-sm font-space font-black text-emerald-400">{store.revenue.toLocaleString()} TJS</span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <span className="text-xs font-bold text-slate-400">{store.transactions}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              {/* Top users */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeIn' as const }}
                className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-xl shadow-2xl shadow-black/20"
              >
                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <span className="text-xs font-black text-foreground uppercase tracking-widest">Фаъолтарин корбарон</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white/[0.02] text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        <th className="px-8 py-4">Корбар</th>
                        <th className="px-8 py-4 text-center">Нақш</th>
                        <th className="px-8 py-4 text-right">Амалиётҳо</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {systemOverview.topUsers.map((u, i) => (
                        <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-[10px] font-black text-blue-500">
                                {u.name.charAt(0)}
                              </div>
                              <span className="text-sm font-black text-foreground">{u.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <span className={cn(
                              "text-[8px] font-black uppercase px-2 py-1 rounded-md border",
                              u.role === 'SUPERADMIN' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                              u.role === 'MANAGER' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 
                              'bg-slate-800 text-slate-400 border-white/5'
                            )}>{u.role}</span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <span className="text-xs font-bold text-slate-400">{u.transactions}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 space-y-10">
      <DashboardHeader 
        title="Таҳлили Тиҷорат" 
        subtitle="Industrial Intelligence Dashboard" 
        icon={BarChart3} 
      />

      {!storeId ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-rose-500/5 border border-rose-500/20 p-12 rounded-[3rem] text-center backdrop-blur-xl"
        >
          <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
            <ShieldAlert size={40} className="text-rose-500" />
          </div>
          <h3 className="text-rose-500 font-space font-black text-2xl uppercase tracking-widest mb-3">МАҒОЗА ВОБАСТА НАШУДААСТ</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">Барои дидани таҳлил ва нишондиҳандаҳои тиҷоратӣ, шумо бояд ба мағозаи фаъол вобаста бошед.</p>
        </motion.div>
      ) : (
        <div className="space-y-10">
          {/* AI Insights Bar - Premium Bento Style */}
          <FeatureGate feature="AI_ANALYTICS">
            <AIInsightsCard storeId={storeId} />
          </FeatureGate>

          {/* Stats Grid - Responsive Multi-Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            <StatsCard 
              title="Даромади умумӣ" 
              value={`${summary?.totalRevenue?.toLocaleString() || 0} с.`} 
              icon={DollarSign}
              color="emerald"
              trend={{ value: 12, isPositive: true }}
            />
            <StatsCard 
              title="Фоидаи соф" 
              value={`${summary?.cleanEarned?.toLocaleString() || 0} с.`} 
              icon={TrendingUp}
              color="amber"
              trend={{ value: 15, isPositive: true }}
            />
            <StatsCard 
              title="Хароҷот (Харид)" 
              value={`${summary?.spent?.toLocaleString() || 0} с.`} 
              icon={Package}
              color="rose"
            />
            <StatsCard 
              title="Қарзҳои додашуда" 
              value={`${summary?.givenDebt?.toLocaleString() || 0} с.`} 
              icon={Users}
              color="amber"
            />
            <StatsCard 
              title="Транзаксияҳо" 
              value={summary?.transactionCount || 0} 
              icon={ShoppingCart}
              color="blue"
              trend={{ value: 8, isPositive: true }}
            />
            <StatsCard 
              title="Миёнаи чек" 
              value={`${summary?.avgOrderValue?.toFixed(2) || 0} с.`} 
              icon={Activity}
              color="blue"
              trend={{ value: 3, isPositive: false }}
            />
            <StatsCard 
              title="Операторони фаъол" 
              value={sellerPerformance?.length || 0} 
              icon={Users}
              color="purple"
            />
            <StatsCard 
              title="Маҳсулоти беҳтарин" 
              value={topProducts?.length || 0} 
              icon={Box}
              color="purple"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10">
            {/* Main Chart Area */}
            <div className="lg:col-span-2">
              <TrendChart data={trends || []} title="Раванди Фурӯш" />
            </div>
            
            {/* Sidebar Stats Area */}
            <div className="space-y-10">
              <FeatureGate feature="AI_ANALYTICS">
                <InventoryHealthList storeId={storeId} />
              </FeatureGate>

              {/* Top Products Card */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-900/40 border border-white/5 rounded-[2.5rem] p-8 backdrop-blur-xl shadow-2xl shadow-black/20"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-space font-bold text-foreground uppercase tracking-tight flex items-center gap-2">
                      <Box className="w-5 h-5 text-amber-500" />
                      Маҳсулоти Беҳтарин
                    </h3>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {topProducts?.map((product: TopProduct, index: number) => (
                    <div key={product.productId} className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/5 flex items-center justify-center text-xs font-black text-slate-500 group-hover:text-amber-500 group-hover:border-amber-500/30 transition-all">
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-black text-foreground group-hover:text-amber-500 transition-colors">{product.name}</p>
                          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">
                            {product.quantity} дона фурӯхта шуд
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-space font-black text-emerald-400">
                          +{Math.round(product.quantity * 1.5)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Seller Performance - Large Responsive Table */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/40 border border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-xl shadow-2xl shadow-black/20"
          >
            <div className="p-8 md:p-10 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl md:text-2xl font-space font-black text-foreground uppercase tracking-tight flex items-center gap-3">
                  <Users className="text-amber-500" />
                  Нишондиҳандаҳои Операторон
                </h3>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mt-2 opacity-50">Performance tracking by agent</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-white/5 rounded-2xl">
                <LayoutGrid size={16} className="text-amber-500" />
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Full List</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/[0.02]">
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Оператор</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">Транзаксияҳо</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">Даромад</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] text-right">Миёнаи чек</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sellerPerformance?.map((seller: SellerPerformance) => (
                    <tr key={seller.sellerId} className="group hover:bg-white/[0.02] transition-all">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-[1.25rem] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 font-space font-black group-hover:scale-110 transition-transform">
                            {seller.name.charAt(0)}
                          </div>
                          <div>
                            <span className="block font-black text-foreground text-sm">{seller.name}</span>
                            <span className="text-[10px] font-black uppercase text-slate-600 tracking-tighter">Verified Seller</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="font-space font-black text-slate-400 text-sm">{seller.transactions}</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="font-space font-black text-foreground text-base">{seller.revenue.toLocaleString()} <span className="text-slate-600 text-xs font-bold uppercase ml-1">с.</span></span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                          <TrendingUp size={12} className="text-emerald-500" />
                          <span className="text-sm font-space font-black text-emerald-400">
                            {(seller.revenue / seller.transactions).toFixed(2)} с.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
