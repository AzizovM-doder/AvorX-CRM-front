'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  CheckCircle2, 
  XCircle, 
  Clock,
  User,
  Store,
  Calendar,
  FileText
} from 'lucide-react';
import { 
  useGetSubscriptionRequestsQuery, 
  useApproveSubscriptionRequestMutation, 
  useRejectSubscriptionRequestMutation 
} from '@/store/api/superadminApi';
import { toast } from 'sonner';

export default function SubscriptionRequestsPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data: requests, isLoading, refetch } = useGetSubscriptionRequestsQuery();
  const [approveRequest, { isLoading: isApproving }] = useApproveSubscriptionRequestMutation();
  const [rejectRequest, { isLoading: isRejecting }] = useRejectSubscriptionRequestMutation();

  const handleApprove = async (id: string, tier: string) => {
    try {
      await approveRequest(id).unwrap();
      toast.success(tier !== 'N/A' ? `Request approved. ${tier} plan activated for 30 days.` : 'Request approved.');
      refetch();
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to approve request');
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Сабаби рад (ихтиёрӣ):');
    if (reason === null) return; // User clicked Cancel
    try {
      await rejectRequest({ id, rejectionReason: reason || undefined }).unwrap();
      toast.success('Request rejected.');
      refetch();
    } catch (err: any) {
      toast.error(err.data?.message || 'Failed to reject request');
    }
  };

  if (!user || user.role !== 'SUPERADMIN') return null;
  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><div className="w-10 h-10 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-space font-black text-foreground tracking-tighter uppercase">Дархостҳои Дастрасӣ</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px] mt-2">Бақайдгирии Платформа / Навбат</p>
        </div>
      </div>

      <div className="bg-muted/30 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-muted/30 text-muted-foreground font-black tracking-[0.2em] uppercase text-[10px]">
              <tr>
                <th className="px-10 py-6">Довталаб</th>
                <th className="px-10 py-6">Мағоза</th>
                <th className="px-10 py-6">Нақши Дархост</th>
                <th className="px-10 py-6">Санаи Пешниҳод</th>
                <th className="px-10 py-6">Ҳолат</th>
                <th className="px-10 py-6 text-right">Қарор</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-10 py-20 text-center text-muted-foreground italic font-medium uppercase tracking-widest text-xs">
                    Навбат айни замон холӣ аст.
                  </td>
                </tr>
              ) : requests?.map((req) => (
                <tr key={req.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-card border border-border flex items-center justify-center">
                        <User className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-foreground font-bold text-sm tracking-tight">{req.user?.name || 'Unknown'}</span>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">{req.user?.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Store className="w-4 h-4 text-muted-foreground" />
                      <span className="font-bold text-xs uppercase tracking-widest">{req.store?.name || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                      req.requestedTier === 'MAX' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                      req.requestedTier === 'PRO' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                      req.requestedTier === 'LITE_PLUS' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      req.requestedTier === 'LITE' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                      'bg-muted/30 text-muted-foreground border-border'
                    }`}>
                      {req.requestedTier || 'N/A'}
                    </span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Calendar className="w-4 h-4 text-slate-700" />
                      <span className="text-xs font-bold tabular-nums">{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                      req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                      req.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      req.status === 'CANCELLED' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                      'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {req.status === 'PENDING' ? <Clock className="w-3 h-3" /> : 
                       req.status === 'APPROVED' ? <CheckCircle2 className="w-3 h-3" /> : 
                       <XCircle className="w-3 h-3" />}
                      {req.status === 'PENDING' ? 'ДАР ИНТИЗОР' : 
                       req.status === 'APPROVED' ? 'ТАСДИҚ ШУД' : 
                       req.status === 'CANCELLED' ? 'БЕКОР ШУД' : 'РАД ШУД'}
                    </span>
                    {req.status === 'REJECTED' && req.rejectionReason && (
                      <p className="text-[9px] text-rose-500/60 font-medium mt-1">Сабаб: {req.rejectionReason}</p>
                    )}
                  </td>
                  <td className="px-10 py-8 text-right">
                    {req.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-3">
                        <button 
                          onClick={() => handleReject(req.id)}
                          disabled={isRejecting || isApproving}
                          className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-rose-500 hover:text-foreground hover:bg-rose-600 border border-rose-500/20 hover:border-rose-600 transition-all disabled:opacity-50"
                        >
                          РАД КАРДАН
                        </button>
                        <button 
                          onClick={() => handleApprove(req.id, req.requestedTier || 'N/A')}
                          disabled={isRejecting || isApproving}
                          className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-emerald-500 hover:text-foreground hover:bg-emerald-600 border border-emerald-500/20 hover:border-emerald-600 transition-all disabled:opacity-50"
                        >
                          ТАСДИҚ КАРДАН
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
