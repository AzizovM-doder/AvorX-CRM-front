'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
} from 'lucide-react';
import { useGetPlatformStatsQuery, useGetAllSubscriptionsQuery, useChangeSubscriptionTierMutation } from '@/store/api/superadminApi';
import {
  useGetCurrentSubscriptionQuery,
  useGetLimitsStatusQuery,
  useGetPlansQuery,
  useGetMySubscriptionRequestsQuery,
  useCreateSubscriptionRequestMutation,
  useCancelRequestMutation,
  SubscriptionTier,
  SubscriptionPlan,
} from '@/store/api/subscriptionApi';
import { TIER_ORDER } from '@/hooks/useSubscription';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

const TIER_COLOR_MAP: Record<string, string> = {
  slate: 'bg-slate-500/10 border-slate-500/20 text-slate-400',
  indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
  emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
  rose: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
  violet: 'bg-violet-500/10 border-violet-500/20 text-violet-400',
};

const TIER_ACCENT_MAP: Record<string, string> = {
  slate: 'from-slate-500/5 to-slate-500/0 border-slate-500/10',
  indigo: 'from-indigo-500/5 to-indigo-500/0 border-indigo-500/10',
  emerald: 'from-emerald-500/5 to-emerald-500/0 border-emerald-500/10',
  amber: 'from-amber-500/5 to-amber-500/0 border-amber-500/10',
  rose: 'from-rose-500/5 to-rose-500/0 border-rose-500/10',
  violet: 'from-violet-500/5 to-violet-500/0 border-violet-500/10',
};

function UsageBar({ current, limit, label }: { current: number; limit: number; label: string }) {
  const t = useTranslations('subscription');
  const pct = limit > 0 ? (current / limit) * 100 : 0;
  const color = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';
  const textColor = pct >= 100 ? 'text-rose-500' : pct >= 80 ? 'text-amber-500' : 'text-emerald-500';

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
        <span className={`text-xs font-black tabular-nums ${textColor}`}>{current}/{limit}</span>
      </div>
      <div className="h-2.5 rounded-full bg-muted/50 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      {pct >= 80 && pct < 100 && (
        <p className="text-[9px] font-bold text-amber-500 uppercase tracking-widest">{t('nearLimit')}</p>
      )}
      {pct >= 100 && (
        <p className="text-[9px] font-bold text-rose-500 uppercase tracking-widest">{t('limitReached')}</p>
      )}
    </div>
  );
}

function PlanCard({
  plan,
  currentTier,
  onRequest,
  isRequesting,
}: {
  plan: SubscriptionPlan;
  currentTier: SubscriptionTier;
  onRequest: (tier: SubscriptionTier) => void;
  isRequesting: boolean;
}) {
  const t = useTranslations('subscription');
  const isCurrent = plan.tier === currentTier;
  const isUpgrade = TIER_ORDER[plan.tier] > TIER_ORDER[currentTier];
  const isDowngrade = TIER_ORDER[plan.tier] < TIER_ORDER[currentTier];
  const colorClasses = TIER_COLOR_MAP[plan.color] || TIER_COLOR_MAP.slate;
  const accentClasses = TIER_ACCENT_MAP[plan.color] || TIER_ACCENT_MAP.slate;

  return (
    <div className={`relative p-8 rounded-[2rem] bg-gradient-to-b ${accentClasses} border backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${plan.isPopular ? 'ring-2 ring-amber-500/30' : ''}`}>
      {plan.isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-amber-500 rounded-full text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          {t('popular')}
        </div>
      )}
      <div className="space-y-5">
        <div>
          <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${colorClasses}`}>
            {plan.name}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-black text-foreground tracking-tighter">
            {plan.tier === 'FREE' ? t('free') : Number(plan.price).toLocaleString()}
          </span>
          {plan.tier !== 'FREE' && (
            <span className="text-sm text-muted-foreground font-bold">{t('somoni')}{t('month')}</span>
          )}
        </div>
        {plan.description && (
          <p className="text-xs text-muted-foreground leading-relaxed">{plan.description}</p>
        )}
        <div className="space-y-2">
          {Array.isArray(plan.features) && plan.features.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{f}</span>
            </div>
          ))}
        </div>
        <div className="pt-2">
          {isCurrent ? (
            <div className="w-full py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{t('active')}</span>
            </div>
          ) : (
            <button
              onClick={() => onRequest(plan.tier)}
              disabled={isRequesting}
              className={`w-full py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50 ${
                isUpgrade
                  ? 'bg-amber-500/10 border border-amber-500/20 text-amber-500 hover:bg-amber-500/20'
                  : 'bg-muted/30 border border-border text-muted-foreground hover:bg-muted/50'
              }`}
            >
              {isUpgrade ? t('upgrade') : t('downgrade')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SuperAdmin View ────────────────────────────────────────────────────────

function SuperAdminView() {
  const t = useTranslations('subscription');
  const { data: stats, isLoading: statsLoading } = useGetPlatformStatsQuery();
  const { data: subsData, isLoading: subsLoading } = useGetAllSubscriptionsQuery();
  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const [changeTier, { isLoading: isChanging }] = useChangeSubscriptionTierMutation();
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);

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
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin" />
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-8 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/20 backdrop-blur-sm relative overflow-hidden group">
          <Zap className="absolute -right-6 -bottom-6 w-32 h-32 text-indigo-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">MRR</p>
          <h3 className="text-4xl font-black text-foreground tracking-tighter">
            {subsData?.reduce((sum: number, s: any) => {
              const plan = plansData?.find((p: any) => p.tier === s.tier);
              return sum + (Number(plan?.price) || 0);
            }, 0).toLocaleString() || 0} {t('somoni')}
          </h3>
        </div>
        <div className="p-8 rounded-[2rem] bg-emerald-600/10 border border-emerald-500/20 backdrop-blur-sm relative overflow-hidden group">
          <CheckCircle2 className="absolute -right-6 -bottom-6 w-32 h-32 text-emerald-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">{t('active')}</p>
          <h3 className="text-4xl font-black text-foreground tracking-tighter">{subsData?.length || 0}</h3>
        </div>
        <div className="p-8 rounded-[2rem] bg-amber-600/10 border border-amber-500/20 backdrop-blur-sm relative overflow-hidden group">
          <Clock className="absolute -right-6 -bottom-6 w-32 h-32 text-amber-500/10 group-hover:scale-110 transition-transform duration-700" />
          <p className="text-[10px] font-black text-amber-400 uppercase tracking-[0.2em] mb-2">{t('expires')}</p>
          <h3 className="text-4xl font-black text-foreground tracking-tighter">
            {subsData?.filter((s: any) => new Date(s.endsAt) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length || 0}
          </h3>
          <p className="text-amber-400/60 text-[9px] mt-4 font-bold uppercase tracking-[0.1em]">Expiring within 7 days</p>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="rounded-[2rem] border border-border bg-card/30 backdrop-blur-md overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-space font-black text-foreground tracking-tight uppercase">{t('allSubscriptions')}</h2>
        </div>
        {!subsData?.length ? (
          <div className="p-12 text-center">
            <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">{t('noSubscriptions')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-left">{t('user')}</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-left">{t('tier')}</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-left">{t('expires')}</th>
                  <th className="px-6 py-4 text-[9px] font-black text-muted-foreground uppercase tracking-widest text-right">{t('changeTier')}</th>
                </tr>
              </thead>
              <tbody>
                {subsData.map((sub: any) => {
                  const isEditing = editingSub === sub.id;
                  const planName = plansData?.find((p: any) => p.tier === sub.tier)?.name || sub.tier;
                  return (
                    <tr key={sub.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-bold text-foreground">{sub.user?.name || '—'}</p>
                          <p className="text-[10px] text-muted-foreground">{sub.user?.phone || ''}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <select
                            value={selectedTier || sub.tier}
                            onChange={(e) => setSelectedTier(e.target.value as SubscriptionTier)}
                            className="bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            {plansData?.map((p: any) => (
                              <option key={p.tier} value={p.tier}>{p.name} — {Number(p.price).toLocaleString()} {t('somoni')}{t('month')}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${tierColorMap[sub.tier] || tierColorMap.FREE}`}>
                            {planName}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                          {new Date(sub.endsAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleTierChange(sub.id, sub.userId)}
                              disabled={isChanging}
                              className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:bg-indigo-500/20 transition-all disabled:opacity-50"
                            >
                              {isChanging ? '...' : t('confirmYes')}
                            </button>
                            <button
                              onClick={() => { setEditingSub(null); setSelectedTier(null); }}
                              className="px-3 py-1.5 rounded-lg bg-muted/30 border border-border text-[9px] font-black text-muted-foreground uppercase tracking-widest hover:bg-muted/50 transition-all"
                            >
                              {t('confirmNo')}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingSub(sub.id); setSelectedTier(sub.tier as SubscriptionTier); }}
                            className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:bg-indigo-500/20 transition-all"
                          >
                            {t('changeTier')}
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

      {/* Plan Catalog */}
      <div>
        <h2 className="text-2xl font-space font-black text-foreground tracking-tighter uppercase mb-6">
          {t('planCatalog')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {plansData?.map((plan: SubscriptionPlan) => (
            <div key={plan.id} className={`relative p-6 rounded-[2rem] bg-gradient-to-b ${TIER_ACCENT_MAP[plan.color] || TIER_ACCENT_MAP.slate} border backdrop-blur-md`}>
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-amber-500 rounded-full text-[8px] font-black text-white uppercase tracking-widest flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  {t('popular')}
                </div>
              )}
              <div className="space-y-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-xl text-[8px] font-black uppercase tracking-widest border ${TIER_COLOR_MAP[plan.color] || TIER_COLOR_MAP.slate}`}>
                  {plan.name}
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-foreground tracking-tighter">
                    {plan.tier === 'FREE' ? t('free') : Number(plan.price).toLocaleString()}
                  </span>
                  {plan.tier !== 'FREE' && (
                    <span className="text-xs text-muted-foreground font-bold">{t('somoni')}{t('month')}</span>
                  )}
                </div>
                {plan.description && (
                  <p className="text-[10px] text-muted-foreground leading-relaxed">{plan.description}</p>
                )}
                <div className="space-y-1.5">
                  {Array.isArray(plan.features) && plan.features.map((f: string, i: number) => (
                    <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Manager View ──────────────────────────────────────────────────────────

function ManagerView() {
  const t = useTranslations('subscription');
  const [confirmTier, setConfirmTier] = useState<SubscriptionTier | null>(null);

  const { data: subData, isLoading: subLoading } = useGetCurrentSubscriptionQuery();
  const { data: limitsData } = useGetLimitsStatusQuery();
  const { data: plansData, isLoading: plansLoading } = useGetPlansQuery();
  const { data: requestsData } = useGetMySubscriptionRequestsQuery();
  const [createRequest, { isLoading: isCreating }] = useCreateSubscriptionRequestMutation();
  const [cancelReq, { isLoading: isCancelling }] = useCancelRequestMutation();

  const currentTier: SubscriptionTier = subData?.subscription?.tier || SubscriptionTier.FREE;
  const pendingRequest = requestsData?.find((r) => r.status === 'PENDING');
  const rejectedRequest = requestsData
    ?.filter((r) => r.status === 'REJECTED')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const handleRequest = (tier: SubscriptionTier) => {
    setConfirmTier(tier);
  };

  const confirmRequest = async () => {
    if (!confirmTier) return;
    try {
      const result = await createRequest({ requestedTier: confirmTier }).unwrap();
      if (result?.status === 'INSTANTLY_ACTIVATED') {
        toast.success(t('instantActivation'));
      } else {
        toast.success(t('requestSubmitted'));
      }
      setConfirmTier(null);
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed');
      setConfirmTier(null);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelReq(id).unwrap();
      toast.success(t('requestCancelled'));
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed');
    }
  };

  const expiryDate = subData?.subscription?.endsAt
    ? new Date(subData.subscription.endsAt).toLocaleDateString()
    : null;

  if (subLoading || plansLoading) {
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
        <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">{t('myPlan')}</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">
          {t('currentPlan')}
        </p>
      </div>

      {/* Pending Request Banner */}
      {pendingRequest && (
        <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-500">
                {t('pendingRequest', { plan: plansData?.find((p) => p.tier === pendingRequest.requestedTier)?.name || pendingRequest.requestedTier || '—' })}
              </p>
              <p className="text-[10px] text-amber-500/60 font-medium uppercase tracking-widest mt-0.5">
                {new Date(pendingRequest.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <button
            onClick={() => handleCancel(pendingRequest.id)}
            disabled={isCancelling}
            className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-amber-500 hover:text-foreground hover:bg-amber-600 border border-amber-500/20 hover:border-amber-600 transition-all disabled:opacity-50"
          >
            {t('cancelRequest')}
          </button>
        </div>
      )}

      {/* Rejected Request Banner */}
      {!pendingRequest && rejectedRequest && (
        <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-rose-500">{t('rejected')}</p>
              {rejectedRequest.rejectionReason && (
                <p className="text-[10px] text-rose-500/60 font-medium mt-0.5">
                  {t('rejectionReason', { reason: rejectedRequest.rejectionReason })}
                </p>
              )}
            </div>
          </div>
          <X className="w-4 h-4 text-rose-500/40" />
        </div>
      )}

      {/* Current Plan Card */}
      <div className="p-8 rounded-[2.5rem] bg-card/50 border border-border backdrop-blur-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Crown className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-foreground tracking-tight">
                {plansData?.find((p) => p.tier === currentTier)?.name || currentTier}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1">
                <CheckCircle2 className="w-3 h-3" />
                {t('active')}
              </span>
            </div>
          </div>
          {expiryDate && currentTier !== 'FREE' && (
            <div className="text-right">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('expiresAt')}</p>
              <p className="text-sm font-bold text-foreground tabular-nums">{expiryDate}</p>
            </div>
          )}
        </div>

        {/* Usage Meters */}
        {limitsData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-border">
            <UsageBar
              current={limitsData.products.current}
              limit={limitsData.products.limit}
              label={t('products')}
            />
            <UsageBar
              current={limitsData.users.current}
              limit={limitsData.users.limit}
              label={t('users')}
            />
          </div>
        )}
      </div>

      {/* Plan Catalog */}
      <div>
        <h2 className="text-2xl font-space font-black text-foreground tracking-tighter uppercase mb-6">
          {t('features')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {plansData?.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              currentTier={currentTier}
              onRequest={handleRequest}
              isRequesting={isCreating}
            />
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      {confirmTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-[2rem] p-10 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-xl font-black text-foreground tracking-tight mb-4">
              {t('confirmRequest', { plan: plansData?.find((p) => p.tier === confirmTier)?.name || confirmTier })}
            </h3>
            <div className="flex gap-3">
              <button
                onClick={confirmRequest}
                disabled={isCreating}
                className="flex-1 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10px] font-black text-amber-500 uppercase tracking-widest hover:bg-amber-500/20 transition-all disabled:opacity-50"
              >
                {t('confirmYes')}
              </button>
              <button
                onClick={() => setConfirmTier(null)}
                className="flex-1 py-3 rounded-xl bg-muted/30 border border-border text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:bg-muted/50 transition-all"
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

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function SubscriptionsPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!user) return;
    // Allow both SUPERADMIN and MANAGER
    if (user.role !== 'SUPERADMIN' && user.role !== 'MANAGER') {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (!user) return null;
  if (user.role !== 'SUPERADMIN' && user.role !== 'MANAGER') return null;

  return user.role === 'SUPERADMIN' ? <SuperAdminView /> : <ManagerView />;
}
