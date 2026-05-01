'use client';

import React, { useState } from 'react';
import { 
  Search, 
  Package, 
  Store, 
  ArrowRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useGlobalSearchProductsQuery } from '@/store/api/productsApi';

export default function GlobalInventorySearch() {
  const [query, setQuery] = useState('');
  const { data: products, isLoading, isFetching } = useGlobalSearchProductsQuery(query, {
    skip: query.length < 2,
  });

  return (
    <div className="space-y-8 p-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-3xl border border-amber-500/20">
            <Search size={32} />
          </div>
          Ҷустуҷӯи Глобалӣ
        </h1>
        <p className="text-muted-foreground mt-2 text-lg font-medium">Ёфтани маҳсулот дар ҳамаи мағозаҳои шабака.</p>
      </header>

      {/* Search Bar */}
      <div className="relative group max-w-2xl">
        <div className="absolute inset-0 bg-amber-500/10 blur-2xl group-focus-within:bg-amber-500/20 transition-all duration-500" />
        <div className="relative flex items-center bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl">
          <Search className="absolute left-6 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Номи маҳсулот ё штрих-кодро ворид кунед..."
            className="w-full bg-transparent border-none focus:ring-0 pl-16 pr-6 py-6 text-xl font-bold placeholder:text-muted-foreground"
            autoFocus
          />
          {isFetching && (
            <div className="absolute right-6">
              <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-[2.5rem]" />
          ))
        ) : products && products.length > 0 ? (
          products.map((product) => (
            <div key={product.id} className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-sm hover:border-amber-500/30 transition-all group relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Package size={120} />
              </div>
              
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-black rounded-full border border-amber-500/20 uppercase tracking-widest">
                  <Store size={12} />
                  {product.store.name}
                </div>
                <div className={`text-sm font-black ${product.quantity > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {product.quantity} адад
                </div>
              </div>

              <h3 className="text-xl font-black text-foreground mb-2 group-hover:text-amber-500 transition-colors leading-tight">
                {product.name}
              </h3>
              <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest mb-6">
                {product.barcode}
              </p>

              <div className="flex justify-between items-end border-t border-border pt-6">
                <div>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-1">Нархи фурӯш</p>
                  <p className="text-2xl font-black text-foreground tabular-nums">
                    {product.maxPrice.toLocaleString()} <span className="text-sm font-bold text-muted-foreground">сом.</span>
                  </p>
                </div>
                <button className="p-3 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 shadow-lg shadow-amber-500/20 transition-all active:scale-95">
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          ))
        ) : query.length >= 2 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
              <AlertCircle size={40} className="text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">Маҳсулот ёфт нашуд</h3>
            <p className="text-muted-foreground mt-2 max-w-xs font-medium">Мо натавонистем маҳсулотеро бо ин ном ё штрих-код пайдо кунем.</p>
          </div>
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center opacity-30">
            <Package size={80} className="mb-4" />
            <p className="font-bold uppercase tracking-widest">Барои ҷустуҷӯ ворид кунед...</p>
          </div>
        )}
      </div>
    </div>
  );
}
