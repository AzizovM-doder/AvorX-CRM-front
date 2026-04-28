'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Ban,
  CheckCircle2,
  Users,
  BarChart3,
  Store
} from 'lucide-react';
import { useGetStoresQuery, useUpdateStoreMutation, useCreateStoreMutation } from '@/store/api/superadminApi';
import { toast } from 'sonner';

export default function StoresPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data, isLoading } = useGetStoresQuery({});
  const [updateStore] = useUpdateStoreMutation();
  const [createStore] = useCreateStoreMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({ name: '', managerPhone: '' });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createStore(formData).unwrap();
      toast.success('Мағоза муваффақона сохта шуд');
      setIsModalOpen(false);
      setFormData({ name: '', managerPhone: '' });
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми сохтан');
    }
  };

  if (!user || user.role !== 'SUPERADMIN') return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-slate-400 text-sm font-medium uppercase tracking-widest mb-1">Идоракунӣ</p>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase">Мағозаҳои Платформа</h2>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/25 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Иловаи Мағозаи Нав
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 p-2 bg-white/5 rounded-3xl border border-white/5">
        <div className="relative flex-1 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Ҷустуҷӯ бо ном, ID ё менеҷер..."
            className="w-full bg-transparent border-none focus:ring-0 pl-14 pr-6 py-4 text-slate-200 placeholder:text-slate-700 font-medium text-sm"
          />
        </div>
        <div className="h-10 w-px bg-white/10 hidden md:block self-center" />
        <button className="flex items-center gap-2 px-6 py-4 text-slate-400 hover:text-white transition-colors font-bold text-xs uppercase tracking-widest">
          <Filter className="w-5 h-5" />
          Филтрҳо
        </button>
      </div>

      {/* Stores Table */}
      <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-sm shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.01]">
              <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Тафсилоти Мағоза</th>
              <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Менеҷер</th>
              <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Нишондиҳандаҳо</th>
              <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Ҳолат</th>
              <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {isLoading ? (
              [1, 2, 3].map(i => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={5} className="px-10 py-12"><div className="h-10 bg-white/5 rounded-2xl w-full" /></td>
                </tr>
              ))
            ) : data?.items.map((store: any) => (
              <tr key={store.id} className="hover:bg-white/[0.02] transition-colors group">
                <td className="px-10 py-8">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xl shadow-inner">
                      {store.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-base font-black text-white group-hover:text-indigo-400 transition-colors tracking-tight">{store.name}</p>
                      <p className="text-[10px] text-slate-600 mt-1 font-mono uppercase tracking-widest">UID: {store.id.substring(0, 8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-8">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-200">{store.manager?.name || 'Unassigned'}</span>
                    <span className="text-xs text-slate-500 font-medium">{store.manager?.phone || 'No phone'}</span>
                  </div>
                </td>
                <td className="px-10 py-8">
                  <div className="flex items-center gap-8">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Sales</span>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-indigo-500" />
                        <span className="text-sm font-black text-slate-300 tabular-nums">{store._count?.transactions || 0}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Team</span>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm font-black text-slate-300 tabular-nums">{store._count?.sellers || 0}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-8">
                  {store.deletedAt ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 text-[10px] font-black uppercase tracking-[0.1em] border border-rose-500/20">
                      <Ban className="w-3.5 h-3.5" /> БАСТА ШУДААСТ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-[0.1em] border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ФАЪОЛ
                    </span>
                  )}
                </td>
                <td className="px-10 py-8 text-right">
                  <button className="p-3 text-slate-600 hover:text-white transition-colors bg-white/0 hover:bg-white/5 rounded-xl">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-xl" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-xl bg-[#0a0a0a] border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="p-10 border-b border-white/5 bg-white/[0.01]">
              <div className="w-16 h-16 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl flex items-center justify-center mb-6">
                <Store className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-3xl font-black text-white tracking-tighter uppercase">Иловаи Мағоза</h3>
              <p className="text-slate-500 text-sm mt-2 font-medium">Бақайдгирии мағозаи нав ва таъини роҳбари он.</p>
            </div>
            <form onSubmit={handleCreate} className="p-10 space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Номи Мағоза</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-[1.25rem] px-6 py-4 text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-800 font-medium"
                  placeholder="М-н: Аверс Душанбе"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Телефони Менеҷер</label>
                <input 
                  required
                  type="text" 
                  value={formData.managerPhone}
                  onChange={e => setFormData({...formData, managerPhone: e.target.value})}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-[1.25rem] px-6 py-4 text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-800 font-medium"
                  placeholder="900000001"
                />
                <p className="text-[10px] text-slate-700 ml-2 italic font-medium tracking-tight">Менеҷер бояд дар система сабт шуда бошад.</p>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-8 py-5 rounded-[1.25rem] border border-white/10 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all"
                >
                  БЕКОР КАРДАН
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-8 py-5 rounded-[1.25rem] bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-indigo-500 shadow-2xl shadow-indigo-500/40 transition-all active:scale-95"
                >
                  ТАЪСИС ДОДАН
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
