'use client';

import React from 'react';

import { useGetTransactionsFilteredQuery } from '@/store/api/transactionsApi';
import { RotateCcw, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function ReturnsPage() {
  const t = useTranslations('returns');
  const { data: transactions = [], isLoading } = useGetTransactionsFilteredQuery(undefined);
  const returns = transactions.filter((tx: any) => tx.type === 'RETURN');

  return (
    <>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
            <RotateCcw className="text-red-500 w-8 h-8" />
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t('subtitle')}</p>
        </header>

        <div className="bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('date')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('product')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('quantity')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('reason')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('seller')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">{t('amount')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                  </td>
                </tr>
              ) : returns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <RotateCcw className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">{t('noReturns')}</p>
                  </td>
                </tr>
              ) : returns.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {tx.items?.map((i: any) => i.product?.name).filter(Boolean).join(', ') || '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">
                    {tx.items?.reduce((sum: number, i: any) => sum + i.quantity, 0) || 0}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                      {tx.note || '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {tx.seller?.name || '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-space font-bold text-red-500">
                      -{Number(tx.totalAmount).toLocaleString()} TJS
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
