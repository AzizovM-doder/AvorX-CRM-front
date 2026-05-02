'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  CreditCard, 
  Zap,
  CheckCircle2,
  Clock,
  Crown,
  AlertTriangle,
  X,
  Sparkles,
  Loader2,
} from 'lucide-react';
import {
  Edit2,
  Trash2,
  Plus,
  Save,
} from 'lucide-react';
import { useGetPlatformStatsQuery, useGetAllSubscriptionsQuery, useChangeSubscriptionTierMutation } from '@/store/api/superadminApi';
import {
  useGetCurrentSubscriptionQuery,
  useGetLimitsStatusQuery,
  useGetPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
  useGetMySubscriptionRequestsQuery,
  useCreateSubscriptionRequestMutation,
  useCancelRequestMutation,
  SubscriptionTier,
  SubscriptionPlan,
} from '@/store/api/subscriptionApi';
import { TIER_ORDER } from '@/hooks/useSubscription';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const TIER_THEMES: Record<string, { bg: string; border: string; accent: string; badge: string; glow: string; ring: string }> = {
  slate: {
    bg: 'from-slate-500/10 via-slate-500/5 to-transparent',
    border: 'border-slate-500/20',
    accent: 'text-slate-400',
    badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(148,163,184,0.15)]',
    ring: 'group-hover:ring-slate-500/20',
  },
  indigo: {
    bg: 'from-indigo-600/15 via-indigo-600/5 to-transparent',
    border: 'border-indigo-500/20',
    accent: 'text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(99,102,241,0.2)]',
    ring: 'group-hover:ring-indigo-500/20',
  },
  emerald: {
    bg: 'from-emerald-600/15 via-emerald-600/5 to-transparent',
    border: 'border-emerald-500/20',
    accent: 'text-emerald-400',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(16,185,129,0.2)]',
    ring: 'group-hover:ring-emerald-500/20',
  },
  amber: {
    bg: 'from-amber-600/15 via-amber-600/5 to-transparent',
    border: 'border-amber-500/20',
    accent: 'text-amber-400',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(245,158,11,0.2)]',
    ring: 'group-hover:ring-amber-500/20',
  },
  rose: {
    bg: 'from-rose-600/15 via-rose-600/5 to-transparent',
    border: 'border-rose-500/20',
    accent: 'text-rose-400',
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(244,63,94,0.2)]',
    ring: 'group-hover:ring-rose-500/20',
  },
  violet: {
    bg: 'from-violet-600/15 via-violet-600/5 to-transparent',
    border: 'border-violet-500/20',
    accent: 'text-violet-400',
    badge: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    glow: 'group-hover:shadow-[0_0_80px_-15px_rgba(139,92,246,0.2)]',
    ring: 'group-hover:ring-violet-500/20',
  },
};

function UsageBar({ current, limit, label }: { current: number; limit: number; label: string }) {
  const t = useTranslations('subscription');
  const percent = Math.min((current / limit) * 100, 100);
  const isDanger = percent > 90;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
        <span className="text-muted-foreground">{label}</span>
        <span className={isDanger ? 'text-rose-500' : 'text-foreground'}>
          {current} / {limit}
        </span>
      </div>
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div 
          className={cn(
            "h-full transition-all duration-500",
            isDanger ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function ManagerView() {
  const t = useTranslations('subscription');
  const { data: subscription } = useGetCurrentSubscriptionQuery();
  const { data: limits } = useGetLimitsStatusQuery();
  const { data: plans } = useGetPlansQuery();
  const { data: requests } = useGetMySubscriptionRequestsQuery();
  const [createRequest, { isLoading: isRequesting }] = useCreateSubscriptionRequestMutation();
  const [cancelRequest] = useCancelRequestMutation();

  const handleRequest = async (tier: SubscriptionTier) => {
    try {
      await createRequest({ requestedTier: tier }).unwrap();
      toast.success('Request sent for approval');
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to send request');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelRequest(id).unwrap();
      toast.success('Request cancelled');
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed');
    }
  };

  const pendingRequest = requests?.find(r => r.status === 'PENDING');

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">{t('subscriptionAndLimits')}</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">{t('managePlan')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Plan Status */}
        <div className="lg:col-span-2 p-10 rounded-[3rem] bg-indigo-600/5 border border-indigo-500/10 backdrop-blur-md relative overflow-hidden group shadow-2xl shadow-indigo-500/5">
          <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Crown className="w-6 h-6" />
                </div>
                <h2 className="text-3xl font-black text-white tracking-tighter uppercase">{subscription?.subscription?.tier || t('free')} {t('plan')}</h2>
              </div>
              <p className="text-sm text-slate-400 font-medium">{t('currentPlanActive')}</p>
            </div>
            {pendingRequest ? (
              <div className="px-8 py-6 rounded-[2rem] bg-amber-500/5 border border-amber-500/20 flex flex-col items-center gap-3">
                <div className="flex items-center gap-2 text-amber-500">
                  <Clock className="w-4 h-4 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t('pending')}: {pendingRequest.requestedTier}</span>
                </div>
                <button 
                  onClick={() => handleCancel(pendingRequest.id)}
                  className="text-[9px] font-bold text-rose-500 hover:text-rose-400 underline uppercase tracking-widest"
                >
                  {t('cancelRequest')}
                </button>
              </div>
            ) : (
              <div className="text-center md:text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t('endsAt')}</p>
                <p className="text-xl font-black text-white">
                  {subscription?.subscription?.endsAt ? new Date(subscription.subscription.endsAt).toLocaleDateString() : t('never')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Usage Gauges */}
        <div className="p-10 rounded-[3rem] bg-slate-900/50 border border-border backdrop-blur-md space-y-8 shadow-2xl shadow-black/20">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">{t('resourceUsage')}</h3>
          <div className="space-y-6">
            <UsageBar current={limits?.products.current || 0} limit={limits?.products.limit || 0} label={t('productInventory')} />
            <UsageBar current={limits?.users.current || 0} limit={limits?.users.limit || 0} label={t('staffAccounts')} />
          </div>
        </div>
      </div>

      {/* Plans Catalog */}
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
          <h2 className="text-2xl font-space font-black text-foreground tracking-tighter uppercase whitespace-nowrap px-4">{t('planCatalog')}</h2>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {plans?.map((plan) => {
            const isCurrent = subscription?.subscription?.tier === plan.tier;
            const theme = TIER_THEMES[plan.color] || TIER_THEMES.slate;
            
            return (
              <div 
                key={plan.id} 
                className={cn(
                  "relative p-10 rounded-[3rem] bg-[#0d0d0f] border transition-all duration-500 group overflow-hidden",
                  theme.border,
                  theme.glow,
                  "hover:scale-[1.02] hover:-translate-y-2 ring-1 ring-transparent",
                  theme.ring,
                  isCurrent && "ring-indigo-500/50"
                )}
              >
                {/* Background Decorative Element */}
                <div className="absolute -right-8 -top-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700 pointer-events-none">
                  <Zap className="w-64 h-64 rotate-12" />
                </div>

                {/* Animated Gradient Background */}
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-50 transition-opacity duration-500",
                  theme.bg
                )} />

                {plan.isPopular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-1.5 bg-amber-500 rounded-full text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2 shadow-xl shadow-amber-500/20 z-10 animate-bounce-subtle">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('popular')}
                  </div>
                )}

                <div className="relative space-y-10 z-10">
                  <div className="space-y-4">
                    <span className={cn(
                      "inline-flex items-center px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] border",
                      theme.badge
                    )}>
                      {plan.name}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-7xl font-black text-white tracking-tighter drop-shadow-2xl">
                        {plan.tier === 'FREE' ? t('free') : Number(plan.price).toLocaleString()}
                      </span>
                      {plan.tier !== 'FREE' && (
                        <div className="flex flex-col">
                          <span className="text-xl font-bold text-slate-500">{t('somoni')}</span>
                          <span className="text-xs font-medium text-slate-600 uppercase tracking-widest">{t('month').replace('/', '')}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="h-[1px] w-full bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{t('features')}</p>
                    <div className="grid grid-cols-1 gap-4">
                      {plan.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-3 group/item">
                          <div className={cn("p-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 transition-transform group-hover/item:scale-110")}>
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          </div>
                          <span className="text-xs text-slate-300 font-bold leading-tight pt-0.5">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button 
                      onClick={() => handleRequest(plan.tier as SubscriptionTier)}
                      disabled={isCurrent || isRequesting || !!pendingRequest}
                      className={cn(
                        "w-full py-5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] transition-all duration-300 shadow-2xl",
                        isCurrent 
                          ? "bg-white/5 border border-white/10 text-slate-400 cursor-not-allowed" 
                          : "bg-white text-black hover:bg-slate-200 hover:scale-[1.02] shadow-white/10"
                      )}
                    >
                      {isCurrent ? t('currentPlan') : !!pendingRequest ? t('requestPending') : t('upgradePlan')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SuperAdminView() {
  const t = useTranslations('subscription');
  const { data: stats, isLoading: statsLoading } = useGetPlatformStatsQuery();
  const { data: subsData, isLoading: subsLoading } = useGetAllSubscriptionsQuery();
  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const [changeTier, { isLoading: isChanging }] = useChangeSubscriptionTierMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdatePlanMutation();
  const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
  const [deletePlan] = useDeletePlanMutation();
  
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);
  
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [planForm, setPlanForm] = useState<Partial<SubscriptionPlan>>({});

  const handleTierChange = async (subId: string, userId: string) => {
    if (!selectedTier) return;
    try {
      await changeTier({ id: subId, tier: selectedTier }).unwrap();
      toast.success(t('tierChanged'));
      setEditingSub(null);
      setSelectedTier(null);
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed');
    }
  };

  const handlePlanUpdate = async () => {
    if (!editingPlan && !isCreatingNew) return;
    try {
      if (isCreatingNew) {
        await createPlan(planForm).unwrap();
        toast.success(t('tierChanged'));
        setIsCreatingNew(false);
      } else if (editingPlan) {
        await updatePlan({ id: editingPlan.id, data: planForm }).unwrap();
        toast.success(t('tierChanged'));
        setEditingPlan(null);
      }
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to save plan');
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;
    try {
      await deletePlan(id).unwrap();
      toast.success('Plan deleted');
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to delete plan');
    }
  };

  const tierColorMap: Record<string, string> = {
    FREE: 'bg-slate-500/10 border-slate-500/20 text-slate-400',
    LITE: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    LITE_PLUS: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    PRO: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    MAX: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
  };

  if (statsLoading || subsLoading || plansLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">{t('manageSubscriptions')}</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">
          {t('allSubscriptions')}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="p-10 rounded-[3rem] bg-indigo-600/10 border border-indigo-500/20 backdrop-blur-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 shadow-2xl shadow-indigo-500/5">
          <Zap className="absolute -right-8 -bottom-8 w-48 h-48 text-indigo-500/10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700" />
          <p className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-4">{t('totalMRR')}</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-6xl font-black text-white tracking-tighter drop-shadow-2xl">
              {subsData?.reduce((sum: number, s: any) => {
                const plan = plansData?.find((p: any) => p.tier === s.tier);
                return sum + (Number(plan?.price) || 0);
              }, 0).toLocaleString() || 0}
            </h3>
            <span className="text-xl font-bold text-indigo-400 uppercase">{t('somoni')}</span>
          </div>
          <div className="mt-8 h-1 w-12 bg-indigo-500/40 rounded-full" />
        </div>

        <div className="p-10 rounded-[3rem] bg-emerald-600/10 border border-emerald-500/20 backdrop-blur-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 shadow-2xl shadow-emerald-500/5">
          <CheckCircle2 className="absolute -right-8 -bottom-8 w-48 h-48 text-emerald-500/10 group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-700" />
          <p className="text-[12px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-4">{t('active')}</p>
          <h3 className="text-6xl font-black text-white tracking-tighter drop-shadow-2xl">{subsData?.length || 0}</h3>
          <div className="mt-8 h-1 w-12 bg-emerald-500/40 rounded-full" />
        </div>

        <div className="p-10 rounded-[3rem] bg-amber-600/10 border border-amber-500/20 backdrop-blur-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 shadow-2xl shadow-amber-500/5">
          <Clock className="absolute -right-8 -bottom-8 w-48 h-48 text-amber-500/10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700" />
          <p className="text-[12px] font-black text-amber-400 uppercase tracking-[0.3em] mb-4">{t('expires')}</p>
          <div className="flex items-baseline gap-4">
            <h3 className="text-6xl font-black text-white tracking-tighter drop-shadow-2xl">
              {subsData?.filter((s: any) => new Date(s.endsAt) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length || 0}
            </h3>
            <span className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">{t('sevenDays')}</span>
          </div>
          <div className="mt-8 h-1 w-12 bg-amber-500/40 rounded-full" />
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="rounded-[3rem] border border-border bg-card/30 backdrop-blur-md overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-border bg-white/[0.02]">
          <h2 className="text-xl font-space font-black text-foreground tracking-tight uppercase">{t('allSubscriptions')}</h2>
        </div>
        {!subsData?.length ? (
          <div className="p-20 text-center">
            <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-6">
              <CreditCard className="w-10 h-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">{t('noSubscriptions')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-white/[0.01]">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-left">{t('user')}</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-left">{t('tier')}</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-left">{t('expires')}</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {subsData.map((sub: any) => {
                  const plan = plansData?.find((p: any) => p.tier === sub.tier);
                  const planName = plan?.name || sub.tier;
                  const isEditing = editingSub === sub.id;

                  return (
                    <tr key={sub.id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xs">
                            {sub.user?.name?.[0] || 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-black text-white tracking-tight">{sub.user?.name || '—'}</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{sub.user?.phone || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        {isEditing ? (
                          <select
                            value={selectedTier || sub.tier}
                            onChange={(e) => setSelectedTier(e.target.value as SubscriptionTier)}
                            className="bg-muted border border-border rounded-xl px-4 py-2 text-xs font-black text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          >
                            {plansData?.map((p: any) => (
                              <option key={p.tier} value={p.tier}>{p.name} — {Number(p.price).toLocaleString()} {t('somoni')}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={cn(
                            "inline-flex items-center px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300",
                            tierColorMap[sub.tier] || tierColorMap.FREE
                          )}>
                            {planName}
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-xs font-bold text-slate-400 tabular-nums uppercase">
                            {new Date(sub.endsAt).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-3">
                            <button
                              onClick={() => handleTierChange(sub.id, sub.userId)}
                              disabled={isChanging}
                              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/20"
                            >
                              {isChanging ? '...' : t('confirmYes')}
                            </button>
                            <button
                              onClick={() => { setEditingSub(null); setSelectedTier(null); }}
                              className="px-4 py-2 rounded-xl bg-card border border-border text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-muted transition-all"
                            >
                              {t('confirmNo')}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingSub(sub.id); setSelectedTier(sub.tier as SubscriptionTier); }}
                            className="p-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-white/10 hover:text-white"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Plan Catalog & Management */}
      <div>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-space font-black text-foreground tracking-tighter uppercase">
              {t('planCatalog')}
            </h2>
            <div className="h-px w-24 bg-gradient-to-r from-amber-500 to-transparent" />
          </div>
          <button 
            onClick={() => {
              setIsCreatingNew(true);
              setPlanForm({
                name: 'New Tier',
                price: 0,
                description: '',
                features: [],
                color: 'slate',
                tier: SubscriptionTier.FREE,
                isPopular: false
              });
            }}
            className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-2xl shadow-amber-500/30 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {t('createPlan')}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {plansData?.map((plan: SubscriptionPlan) => {
            const theme = TIER_THEMES[plan.color] || TIER_THEMES.slate;
            return (
              <div 
                key={plan.id} 
                className={cn(
                  "relative p-10 rounded-[3rem] bg-[#0d0d0f] border transition-all duration-500 group overflow-hidden shadow-2xl shadow-black/40",
                  theme.border,
                  theme.glow,
                  "hover:scale-[1.02] hover:-translate-y-2 ring-1 ring-transparent",
                  theme.ring
                )}
              >
                {/* Background Decorative Element */}
                <div className="absolute -right-8 -top-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700 pointer-events-none">
                  <Crown className="w-64 h-64 rotate-12" />
                </div>

                {/* Animated Gradient Background */}
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-50 transition-opacity duration-500",
                  theme.bg
                )} />

                {plan.isPopular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-1.5 bg-amber-500 rounded-full text-[10px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2 shadow-xl shadow-amber-500/20 z-10 animate-bounce-subtle">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('popular')}
                  </div>
                )}
                
                {/* Management Controls */}
                <div className="absolute top-6 right-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-20">
                  <button 
                    onClick={() => {
                      setEditingPlan(plan);
                      setPlanForm({
                        name: plan.name,
                        price: plan.price,
                        description: plan.description,
                        features: plan.features,
                        color: plan.color,
                        isPopular: plan.isPopular
                      });
                    }}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 text-slate-400 hover:text-white transition-all shadow-xl"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeletePlan(plan.id)}
                    className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 backdrop-blur-md hover:bg-red-500/20 text-red-500 transition-all shadow-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative space-y-10 z-10">
                  <div className="space-y-4">
                    <span className={cn(
                      "inline-flex items-center px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] border",
                      theme.badge
                    )}>
                      {plan.name}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-7xl font-black text-white tracking-tighter drop-shadow-2xl">
                        {plan.tier === 'FREE' ? t('free') : Number(plan.price).toLocaleString()}
                      </span>
                      {plan.tier !== 'FREE' && (
                        <div className="flex flex-col">
                          <span className="text-xl font-bold text-slate-500">{t('somoni')}</span>
                          <span className="text-xs font-medium text-slate-600 uppercase tracking-widest">{t('month').replace('/', '')}</span>
                        </div>
                      )}
                    </div>
                    {plan.description && (
                      <p className="text-sm text-slate-400 leading-relaxed font-medium max-w-[90%]">{plan.description}</p>
                    )}
                  </div>

                  <div className="h-[1px] w-full bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{t('features')}</p>
                    <div className="grid grid-cols-1 gap-4">
                      {Array.isArray(plan.features) && plan.features.map((f: string, i: number) => (
                        <div key={i} className="flex items-start gap-3 group/item">
                          <div className={cn("p-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 transition-transform group-hover/item:scale-110")}>
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          </div>
                          <span className="text-xs text-slate-300 font-bold leading-tight pt-0.5">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button className={cn(
                      "w-full py-5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] transition-all duration-300",
                      plan.tier === 'FREE' 
                        ? "bg-white/5 border border-white/10 text-slate-400 cursor-not-allowed" 
                        : "bg-white text-black hover:bg-slate-200 hover:scale-[1.02] shadow-2xl shadow-white/10"
                    )}>
                      {plan.tier === 'FREE' ? t('currentPlan') : t('selectPlan')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Plan Editor Modal */}
      {(editingPlan || isCreatingNew) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-[#0d0d0f] border border-white/10 rounded-[3rem] w-full max-w-2xl my-auto shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div>
                <h3 className="text-2xl font-space font-black text-white tracking-tight uppercase">
                  {isCreatingNew ? t('createPlan') : `${t('editPlan')}: ${editingPlan?.tier}`}
                </h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">{t('industrialPlanConfig')}</p>
              </div>
              <button 
                onClick={() => {
                  setEditingPlan(null);
                  setIsCreatingNew(false);
                }}
                className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>
            
            <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">{t('planIdentifier')}</label>
                  <input 
                    type="text"
                    value={planForm.name || ''}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    placeholder="e.g. ENTERPRISE PLUS"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">{t('pricingTJS')}</label>
                  <input 
                    type="number"
                    value={planForm.price || 0}
                    onChange={(e) => setPlanForm({ ...planForm, price: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Subscription Tier</label>
                  <select 
                    value={planForm.tier || ''}
                    onChange={(e) => setPlanForm({ ...planForm, tier: e.target.value as SubscriptionTier })}
                    disabled={!isCreatingNew}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 transition-all appearance-none"
                  >
                    {Object.values(SubscriptionTier).map(t => (
                      <option key={t} value={t} className="bg-[#0d0d0f]">{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">{t('visualTheme')}</label>
                  <select 
                    value={planForm.color || 'slate'}
                    onChange={(e) => setPlanForm({ ...planForm, color: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all appearance-none"
                  >
                    {Object.keys(TIER_THEMES).map(c => (
                      <option key={c} value={c} className="bg-[#0d0d0f]">{c.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">{t('coreCapabilities')}</label>
                <textarea 
                  value={planForm.features?.join('\n') || ''}
                  onChange={(e) => setPlanForm({ ...planForm, features: e.target.value.split('\n') })}
                  rows={5}
                  className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-4 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all resize-none"
                  placeholder="Unlimited Products&#10;24/7 Priority Support&#10;AI Analytics Enabled"
                />
              </div>

              <div className="flex items-center gap-4 p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10">
                <input 
                  type="checkbox"
                  id="isPopular"
                  checked={planForm.isPopular || false}
                  onChange={(e) => setPlanForm({ ...planForm, isPopular: e.target.checked })}
                  className="w-5 h-5 rounded-lg accent-amber-500"
                />
                <label htmlFor="isPopular" className="text-[11px] font-black text-amber-500 uppercase tracking-widest cursor-pointer select-none">
                  {t('highlightPopular')}
                </label>
              </div>
            </div>
            
            <div className="p-10 border-t border-white/10 bg-white/[0.02] flex gap-4">
              <button 
                onClick={handlePlanUpdate}
                disabled={isUpdating || isCreating}
                className="flex-1 flex items-center justify-center gap-3 py-5 rounded-[1.5rem] bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-[0.2em] hover:bg-amber-600 transition-all shadow-2xl shadow-amber-500/30 disabled:opacity-50 active:scale-95"
              >
                {(isUpdating || isCreating) ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <><Save className="w-4 h-4" /> {isCreatingNew ? t('commitPlan') : t('saveModifications')}</>
                )}
              </button>
              <button 
                onClick={() => {
                  setEditingPlan(null);
                  setIsCreatingNew(false);
                }}
                className="flex-1 py-5 rounded-[1.5rem] bg-white/5 border border-white/10 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] hover:bg-white/10 hover:text-white transition-all"
              >
                {t('confirmNo')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SubscriptionsPageContent() {
  const user = useSelector((state: RootState) => state.auth.user);
  const isSuperAdmin = user?.role === 'SUPERADMIN';

  if (isSuperAdmin) return <SuperAdminView />;
  return <ManagerView />;
}
