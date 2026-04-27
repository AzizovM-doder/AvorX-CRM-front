'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Package, Plus, Search, AlertTriangle, Loader2 } from 'lucide-react';
import { ProductModal } from '@/components/inventory/ProductModal';

export default function InventoryPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: products = [], isLoading } = useGetProductsQuery();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
              <Package className="text-amber-500 w-8 h-8" />
              Анбори маҳсулот
            </h1>
            <p className="text-slate-500 text-sm mt-1">Идоракунии миқдор ва нархҳои маҳсулот</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            МАҲСУЛОТИ НАВ
          </button>
        </header>

        <ProductModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Намуди маҳсулот</div>
            <div className="text-3xl font-space font-bold text-white">{products.length}</div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-amber-500/50 text-xs font-bold uppercase tracking-widest mb-1">Миқдори умумӣ</div>
            <div className="text-3xl font-space font-bold text-white">
              {products.reduce((sum, p) => sum + p.quantity, 0)}
            </div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-red-500/50 text-xs font-bold uppercase tracking-widest mb-1">Камбуд дар анбор</div>
            <div className="text-3xl font-space font-bold text-red-400">
              {products.filter(p => p.quantity <= p.minStock).length}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Маҳсулот</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Штрих-код</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Миқдор</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Нарх (Max)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-600">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-600 font-medium">Маҳсулот ёфт нашуд</td>
                </tr>
              ) : products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white group-hover:text-amber-500 transition-colors">{product.name}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-mono">
                    {product.barcode || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-space font-bold ${product.quantity <= product.minStock ? 'text-red-400' : 'text-emerald-400'}`}>
                        {product.quantity}
                      </span>
                      {product.quantity <= product.minStock && <AlertTriangle className="w-4 h-4 text-red-500" />}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-space font-bold text-white">
                      {Number(product.maxPrice).toLocaleString()} TJS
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
