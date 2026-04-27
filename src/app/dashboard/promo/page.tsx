'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  useGetAllPromosQuery, 
  useCreatePromoMutation, 
  useTogglePromoMutation,
  PromoType
} from '@/store/api/promoApi';
import { 
  Ticket, 
  Plus, 
  Calendar, 
  Users, 
  Power,
  Loader2,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useEffect } from 'react';

export default function PromoAdminPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: promos = [], isLoading } = useGetAllPromosQuery();
  const [createPromo, { isLoading: isCreating }] = useCreatePromoMutation();
  const [togglePromo] = useTogglePromoMutation();
  const [mounted, setMounted] = useState(false);
  const [newPromo, setNewPromo] = useState({
    code: '',
    type: PromoType.PERCENT,
    value: 10,
    expiresAt: '',
    maxUses: ''
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router, mounted]);

  if (!mounted || !user || user.role !== 'SUPERADMIN') {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPromo({
        ...newPromo,
        value: Number(newPromo.value),
        maxUses: newPromo.maxUses ? Number(newPromo.maxUses) : null,
      } as any).unwrap();
      toast.success('Промокод сохта шуд ✅');
      setNewPromo({ code: '', type: PromoType.PERCENT, value: 10, expiresAt: '', maxUses: '' });
    } catch (err) {
      toast.error('Хатогӣ ҳангоми сохтани промокод ❌');
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await togglePromo(id).unwrap();
      toast.success('Ҳолати промокод иваз шуд ✅');
    } catch (err) {
      toast.error('Хатогӣ ❌');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
            <Ticket className="w-8 h-8 text-emerald-500" />
            Идоракунии Промокодҳо
          </h1>
          <p className="text-slate-500 mt-1">Сохтан ва назорати тахфифҳо</p>
        </header>

        <div className="grid grid-cols-12 gap-8">
          {/* Create Promo Form */}
          <div className="col-span-4">
            <form onSubmit={handleCreate} className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl space-y-4 sticky top-8">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-4">
                <Plus className="w-5 h-5 text-amber-500" />
                Промокоди нав
              </h3>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Код</label>
                <input 
                  type="text" 
                  value={newPromo.code}
                  onChange={(e) => setNewPromo({...newPromo, code: e.target.value.toUpperCase()})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 mt-1 focus:border-amber-500/50 focus:outline-none"
                  placeholder="МАС: SUMMER20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Намуд</label>
                  <select 
                    value={newPromo.type}
                    onChange={(e) => setNewPromo({...newPromo, type: e.target.value as any})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 mt-1 focus:border-amber-500/50 focus:outline-none"
                  >
                    <option value="PERCENT">Фоиз (%)</option>
                    <option value="DAYS">Рӯзҳо (Days)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Қимат</label>
                  <input 
                    type="number" 
                    value={newPromo.value}
                    onChange={(e) => setNewPromo({...newPromo, value: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 mt-1 focus:border-amber-500/50 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Мӯҳлат</label>
                <input 
                  type="date" 
                  value={newPromo.expiresAt}
                  onChange={(e) => setNewPromo({...newPromo, expiresAt: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 mt-1 focus:border-amber-500/50 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Лимити истифода (ихтиёрӣ)</label>
                <input 
                  type="number" 
                  value={newPromo.maxUses}
                  onChange={(e) => setNewPromo({...newPromo, maxUses: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 mt-1 focus:border-amber-500/50 focus:outline-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={isCreating}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all mt-4"
              >
                {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'СОХТАН'}
              </button>
            </form>
          </div>

          {/* Promos List */}
          <div className="col-span-8">
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <th className="px-6 py-4">Код</th>
                    <th className="px-6 py-4">Намуд</th>
                    <th className="px-6 py-4">Қимат</th>
                    <th className="px-6 py-4">Истифода</th>
                    <th className="px-6 py-4">Мӯҳлат</th>
                    <th className="px-6 py-4">Ҳолат</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-600">Loading...</td>
                    </tr>
                  ) : promos.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-600">Промокодҳо ёфт нашуданд</td>
                    </tr>
                  ) : (
                    promos.map((promo) => (
                      <tr key={promo.id} className="hover:bg-slate-800/20 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="font-space font-bold text-slate-100">{promo.code}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-slate-400">{promo.type}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-space font-bold text-amber-500">
                            {promo.value}{promo.type === 'PERCENT' ? '%' : ' рӯз'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-xs text-slate-200">{promo.usageCount} / {promo.maxUses || '∞'}</span>
                            <div className="w-16 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                              <div 
                                className="h-full bg-emerald-500" 
                                style={{ width: `${promo.maxUses ? (promo.usageCount / promo.maxUses) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <Calendar className="w-3 h-3" />
                            {new Date(promo.expiresAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleToggle(promo.id)}
                            className={cn(
                              "p-2 rounded-xl transition-all",
                              promo.isActive 
                                ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20" 
                                : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                            )}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
