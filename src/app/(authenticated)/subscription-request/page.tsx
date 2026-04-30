'use client';

import React from 'react';
import { 
  Lock, 
  Clock, 
  CheckCircle2, 
  XCircle
} from 'lucide-react';
import { 
  useCreateSubscriptionRequestMutation, 
  useGetMySubscriptionRequestsQuery,
  SubscriptionTier
} from '@/store/api/subscriptionApi';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

export default function SubscriptionRequestPage() {
  const t = useTranslations('subscription');
  const { data: requests, isLoading, refetch } = useGetMySubscriptionRequestsQuery();
  const [createRequest, { isLoading: isSubmitting }] = useCreateSubscriptionRequestMutation();

  const handleRequestAccess = async () => {
    try {
      await createRequest({ requestedTier: SubscriptionTier.LITE }).unwrap();
      toast.success(t('requestSubmitted'));
      refetch();
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to submit request.');
    }
  };

  const pendingRequest = requests?.find(r => r.status === 'PENDING');
  const rejectedRequest = requests?.find(r => r.status === 'REJECTED');
  const approvedRequest = requests?.find(r => r.status === 'APPROVED');

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in zoom-in-95 duration-500">
      <div className="w-full max-w-lg bg-card/50 border border-border p-8 rounded-3xl backdrop-blur-sm text-center">
        <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-amber-500" />
        </div>
        
        <h1 className="text-3xl font-space font-bold text-foreground tracking-tight mb-2">
          {t('accessRestricted')}
        </h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          {t('requestAccess')}
        </p>

        {isLoading ? (
          <div className="flex justify-center py-4">
            <div className="w-8 h-8 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
          </div>
        ) : pendingRequest ? (
          <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl">
            <Clock className="w-8 h-8 text-blue-400 mx-auto mb-3" />
            <h3 className="text-blue-400 font-bold mb-1">{t('requestPending')}</h3>
            <p className="text-blue-400/80 text-sm">{t('pendingOnDate', { date: new Date(pendingRequest.createdAt).toLocaleDateString() })}</p>
          </div>
        ) : rejectedRequest && !approvedRequest ? (
          <div className="space-y-6">
            <div className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-2xl">
              <XCircle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
              <h3 className="text-rose-400 font-bold mb-1">{t('requestRejected')}</h3>
              <p className="text-rose-400/80 text-sm">{t('rejectedHint')}</p>
            </div>
            <button 
              onClick={handleRequestAccess}
              disabled={isSubmitting}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-white rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {isSubmitting ? t('submitting') : t('submitNew')}
            </button>
          </div>
        ) : approvedRequest ? (
           <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
            <h3 className="text-emerald-400 font-bold mb-1">{t('subscriptionApproved')}</h3>
            <p className="text-emerald-400/80 text-sm">{t('refreshHint')}</p>
          </div>
        ) : (
          <button 
            onClick={handleRequestAccess}
            disabled={isSubmitting}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-white rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {isSubmitting ? t('submitting') : t('requestSubscriptionAccess')}
          </button>
        )}
      </div>
    </div>
  );
}
