'use client';

import React from 'react';

import { useGetDefectivesQuery } from '@/store/api/defectiveApi';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function DefectivePage() {
  const t = useTranslations('defective');
  const { data: defectives = [], isLoading } = useGetDefectivesQuery();

  const totalCount = defectives.length;
  const totalQty = defectives.reduce((sum: number, d: any) => sum + d.quantity, 0);

  return (
    <>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
            <AlertTriangle className="text-amber-500 w-8 h-8" />
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{t('subtitle')}</p>
        </header>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 backdrop-blur-md">
            <p className="text-xs text-amber-500/70 uppercase tracking-widest font-bold">{t('totalDefective')}</p>
            <p className="text-3xl font-space font-bold text-amber-500 mt-1">{totalCount}</p>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 backdrop-blur-md">
            <p className="text-xs text-amber-500/70 uppercase tracking-widest font-bold">{t('quantity')}</p>
            <p className="text-3xl font-space font-bold text-amber-500 mt-1">{totalQty}</p>
          </div>
        </div>

        <div className="bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('product')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('quantity')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('reason')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('reporter')}</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('date')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                  </td>
                </tr>
              ) : defectives.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <AlertTriangle className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    <p className="font-medium">{t('noDefective')}</p>
                  </td>
                </tr>
              ) : defectives.map((d: any) => (
                <tr key={d.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 text-sm text-foreground font-medium">
                    {d.product?.name || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      {d.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground max-w-[300px] truncate">
                    {d.reason}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {d.reporter?.name || '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(d.createdAt).toLocaleString()}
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
