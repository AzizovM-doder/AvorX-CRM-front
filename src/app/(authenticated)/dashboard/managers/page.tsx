'use client';

import React from 'react';
import { Users, Search, Filter, Shield, Mail, Phone, MoreHorizontal, UserPlus } from 'lucide-react';

const MANAGERS = [
  { id: 1, name: 'Бахтиёр Раҳимов', email: 'bakhtiyor@avorx.com', phone: '900000001', role: 'SuperAdmin', stores: 'Global', status: 'Active' },
  { id: 2, name: 'Сомон Исломов', email: 'somon@ind.tj', phone: '900112233', role: 'Manager', stores: 'Dushanbe Metal', status: 'Active' },
  { id: 3, name: 'Алина Зарипова', email: 'alina@factory.tj', phone: '900445566', role: 'Manager', stores: 'Khujand Textile', status: 'Away' }
];

export default function ManagersPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-indigo-500 text-sm font-black uppercase tracking-[0.2em] mb-2">Access Control</p>
          <h2 className="text-4xl font-space font-bold text-foreground tracking-tight">Global Managers</h2>
        </div>
        <button className="flex items-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95">
          <UserPlus className="w-5 h-5" />
          Invite Global Manager
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 p-2 bg-muted/30 rounded-2xl border border-border backdrop-blur-md">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search by name, email or store..."
            className="w-full bg-transparent border-none focus:ring-0 pl-12 pr-4 py-3 text-foreground placeholder:text-muted-foreground font-medium"
          />
        </div>
        <div className="h-10 w-px bg-white/10 hidden md:block self-center" />
        <button className="flex items-center gap-2 px-6 py-3 text-muted-foreground hover:text-foreground transition-colors font-bold uppercase text-[10px] tracking-widest">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MANAGERS.map((manager) => (
          <div key={manager.id} className="group p-6 bg-card/40 border border-border rounded-3xl hover:border-indigo-500/50 hover:bg-indigo-500/[0.02] transition-all duration-300 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-border flex items-center justify-center text-xl font-bold text-foreground group-hover:from-indigo-500 group-hover:to-violet-600 transition-all duration-500">
                {manager.name.charAt(0)}
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                manager.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
              }`}>
                {manager.status}
              </div>
            </div>

            <h3 className="text-xl font-space font-bold text-foreground mb-1 group-hover:text-indigo-400 transition-colors">{manager.name}</h3>
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-6">
              <Shield className="w-3 h-3 text-indigo-500" />
              {manager.role} • {manager.stores}
            </div>

            <div className="space-y-3 pt-6 border-t border-border group-hover:border-indigo-500/20 transition-colors">
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                {manager.email}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                {manager.phone}
              </div>
            </div>

            <button className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
