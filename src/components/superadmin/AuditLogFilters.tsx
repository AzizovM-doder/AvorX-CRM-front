'use client';

import React from 'react';
import { Search, Filter, Calendar, Store, User, X } from 'lucide-react';
import { useGetStoresQuery } from '@/store/api/superadminApi';

interface AuditLogFiltersProps {
  filters: {
    storeId?: string;
    userId?: string;
    entity?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
  };
  setFilters: (filters: any) => void;
  onClear: () => void;
}

export const AuditLogFilters: React.FC<AuditLogFiltersProps> = ({
  filters,
  setFilters,
  onClear,
}) => {
  const { data: storesData } = useGetStoresQuery({ take: 100 });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev: any) => ({ ...prev, [name]: value || undefined }));
  };

  return (
    <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 mb-8 backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
            <Filter className="w-5 h-5 text-indigo-400" />
          </div>
          <h2 className="text-sm font-black text-white uppercase tracking-[0.2em]">Филтрҳои Пешрафта</h2>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-2 px-4 py-2 text-[10px] font-black text-slate-500 hover:text-white transition-colors uppercase tracking-widest bg-white/5 rounded-xl border border-white/5 hover:border-white/10"
        >
          <X className="w-3.5 h-3.5" />
          Тоза кардан
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {/* Store Filter */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Мағоза</label>
          <div className="relative group">
            <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <select
              name="storeId"
              value={filters.storeId || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none cursor-pointer"
            >
              <option value="">Ҳамаи Мағозаҳо</option>
              {storesData?.items.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Entity Filter */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Объект</label>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="text"
              name="entity"
              placeholder="МАС: PRODUCT"
              value={filters.entity || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 placeholder:text-slate-800 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
            />
          </div>
        </div>

        {/* Action Filter */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Амалиёт</label>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="text"
              name="action"
              placeholder="МАС: POST /api/v1/pos/checkout"
              value={filters.action || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 placeholder:text-slate-800 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
            />
          </div>
        </div>

        {/* User Filter */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">ID-и Корбар</label>
          <div className="relative group">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="text"
              name="userId"
              placeholder="UUID Корбар"
              value={filters.userId || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 placeholder:text-slate-800 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
            />
          </div>
        </div>

        {/* Start Date */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">Аз Вақти</label>
          <div className="relative group">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="date"
              name="startDate"
              value={filters.startDate || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">То Вақти</label>
          <div className="relative group">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="date"
              name="endDate"
              value={filters.endDate || ''}
              onChange={handleChange}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-xs font-bold text-slate-300 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
