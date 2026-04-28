'use client';

import React from 'react';
import { 
  Lock, 
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { 
  useCreateSubscriptionRequestMutation, 
  useGetMySubscriptionRequestsQuery 
} from '@/store/api/subscriptionApi';
import { toast } from 'sonner';

export default function SubscriptionRequestPage() {
  const { data: requests, isLoading, refetch } = useGetMySubscriptionRequestsQuery();
  const [createRequest, { isLoading: isSubmitting }] = useCreateSubscriptionRequestMutation();

  const handleRequestAccess = async () => {
    try {
      await createRequest().unwrap();
      toast.success('Your subscription request has been submitted.');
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
      <div className="w-full max-w-lg bg-slate-900/50 border border-slate-800 p-8 rounded-3xl backdrop-blur-sm text-center">
        <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-amber-500" />
        </div>
        
        <h1 className="text-3xl font-space font-bold text-white tracking-tight mb-2">
          Access Restricted
        </h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          AvorX CRM requires an active, approved subscription to access its core features. Please request access from the platform administrators.
        </p>

        {isLoading ? (
          <div className="flex justify-center py-4">
            <div className="w-8 h-8 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
          </div>
        ) : pendingRequest ? (
          <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl">
            <Clock className="w-8 h-8 text-blue-400 mx-auto mb-3" />
            <h3 className="text-blue-400 font-bold mb-1">Request Pending</h3>
            <p className="text-blue-400/80 text-sm">Your request was submitted on {new Date(pendingRequest.createdAt).toLocaleDateString()}. Please wait for an administrator to review it.</p>
          </div>
        ) : rejectedRequest && !approvedRequest ? (
          <div className="space-y-6">
            <div className="bg-rose-500/10 border border-rose-500/20 p-6 rounded-2xl">
              <XCircle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
              <h3 className="text-rose-400 font-bold mb-1">Request Rejected</h3>
              <p className="text-rose-400/80 text-sm">Your previous request was rejected. You can submit a new one.</p>
            </div>
            <button 
              onClick={handleRequestAccess}
              disabled={isSubmitting}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit New Request'}
            </button>
          </div>
        ) : approvedRequest ? (
           <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
            <h3 className="text-emerald-400 font-bold mb-1">Subscription Approved</h3>
            <p className="text-emerald-400/80 text-sm">Please refresh the page to access your dashboard.</p>
          </div>
        ) : (
          <button 
            onClick={handleRequestAccess}
            disabled={isSubmitting}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Request Subscription Access'}
          </button>
        )}
      </div>
    </div>
  );
}
