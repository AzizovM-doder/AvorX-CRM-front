'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useGetCustomersQuery, useCreateCustomerMutation } from '@/store/api/customersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Users, Plus, Phone, CreditCard, Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomersPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: customers = [], isLoading } = useGetCustomersQuery();
  const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createCustomer({ storeId: user.storeId!, name: newName, phone: newPhone }).unwrap();
      setShowAddModal(false);
      setNewName('');
      setNewPhone('');
    } catch (err) {
      toast.error('Хатогӣ ҳангоми иловаи мизоҷ');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
              <Users className="text-amber-500 w-8 h-8" />
              Мизоҷон
            </h1>
            <p className="text-slate-500 text-sm mt-1">Идоракунии пойгоҳи мизоҷон ва қарзҳо</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            МИЗОҶИ НАВ
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Умумӣ</div>
            <div className="text-3xl font-space font-bold text-white">{customers.length}</div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-amber-500/50 text-xs font-bold uppercase tracking-widest mb-1">Қарзи умумӣ</div>
            <div className="text-3xl font-space font-bold text-amber-500">
              {customers.reduce((sum, c) => sum + Number(c.totalDebt), 0).toLocaleString()} <span className="text-sm font-sans">TJS</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Ном</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Телефон</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Қарз</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-600">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-600 font-medium">Мизоҷон ёфт нашуданд</td>
                </tr>
              ) : customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white group-hover:text-amber-500 transition-colors">{customer.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Phone className="w-3.5 h-3.5 text-slate-600" />
                      {customer.phone || '—'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className={`font-space font-bold ${Number(customer.totalDebt) > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {Number(customer.totalDebt).toLocaleString()} TJS
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl shadow-amber-500/5">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Users className="text-amber-500" />
              Мизоҷи нав
            </h2>
            <form onSubmit={handleAddCustomer} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Ном</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-4 text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Телефон (ихтиёрӣ)</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-4 text-slate-200 focus:outline-none focus:border-amber-500/50 transition-all"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-4 rounded-2xl border border-slate-800 text-slate-400 font-bold hover:bg-slate-800 transition-all"
                >
                  БЕКОР
                </button>
                <button 
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-4 rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center"
                >
                  {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'САБТ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
