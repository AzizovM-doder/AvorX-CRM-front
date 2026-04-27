'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useGetTransactionsQuery } from '@/store/api/transactionsApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { History, ShoppingCart, ArrowRightLeft, CreditCard, Banknote, Users, Loader2 } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: transactions = [], isLoading } = useGetTransactionsQuery();

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
            <History className="text-amber-500 w-8 h-8" />
            Таърихи амалиётҳо
          </h1>
          <p className="text-slate-500 text-sm mt-1">Рӯйхати ҳамаи фурӯш ва бозгаштҳо</p>
        </header>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Сана</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Намуд</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Пардохт</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Мизоҷ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Маблағ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600 font-medium">Амалиётҳо ёфт нашуданд</td>
                </tr>
              ) : [...transactions].reverse().map((tx: any) => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      tx.type === 'SALE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {tx.type === 'SALE' ? 'Фурӯш' : 'Бозгашт'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-400 text-xs">
                      {tx.paymentMethod === 'CASH' && <Banknote className="w-3.5 h-3.5" />}
                      {tx.paymentMethod === 'CARD' && <CreditCard className="w-3.5 h-3.5" />}
                      {tx.paymentMethod === 'DEBT' && <Users className="w-3.5 h-3.5 text-amber-500" />}
                      {tx.paymentMethod === 'CASH' ? 'Нақд' : tx.paymentMethod === 'CARD' ? 'Корт' : 'Қарз'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    {tx.customer?.name || '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-space font-bold text-white">
                      {Number(tx.totalAmount).toLocaleString()} TJS
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
