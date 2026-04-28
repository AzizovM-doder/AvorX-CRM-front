'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  ShieldCheck, 
  User, 
  Store, 
  Calendar,
  Info,
  Clock
} from 'lucide-react';
import { useGetAuditLogsQuery } from '@/store/api/superadminApi';

export default function AuditLogsPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data, isLoading } = useGetAuditLogsQuery({ take: 50 });

  if (!user || user.role !== 'SUPERADMIN') return null;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-space font-black text-white tracking-tighter uppercase">Таърихи Система</h1>
          <p className="text-slate-500 font-medium uppercase tracking-[0.2em] text-[10px] mt-2">Шаффофияти Таърихӣ / Глобалӣ</p>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Ҳолати Муҳофизат</span>
        </div>
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-md shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white/[0.01] text-slate-500 font-black tracking-[0.2em] uppercase text-[10px]">
              <tr>
                <th className="px-10 py-6">Амалиёт</th>
                <th className="px-10 py-6">Иҷрокунанда</th>
                <th className="px-10 py-6">Макон</th>
                <th className="px-10 py-6">Вақт</th>
                <th className="px-10 py-6 text-right">Тафсилот</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-10 py-10"><div className="h-6 bg-white/5 rounded-xl w-full" /></td>
                  </tr>
                ))
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center text-slate-700 italic font-medium uppercase tracking-widest text-xs">
                    Ягон сабти таърихӣ ёфт нашуд.
                  </td>
                </tr>
              ) : data?.items.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-10 py-8">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight text-sm">{log.action}</span>
                        <span className="text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg text-slate-500 font-bold tracking-widest">{log.entity}</span>
                      </div>
                      <span className="text-[10px] text-slate-700 font-mono tracking-widest uppercase">ID: {log.entityId.substring(0, 8)}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:border-indigo-500/30 transition-colors">
                        <User className="w-4 h-4 text-slate-500 group-hover:text-indigo-400" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-bold text-sm tracking-tight">{log.user?.name || 'Системаи Автоматӣ'}</span>
                        <span className="text-[10px] text-slate-600 font-medium uppercase tracking-widest">{log.user?.phone || 'Дохилӣ'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-3 text-slate-400">
                      <Store className="w-4 h-4 text-slate-600" />
                      <span className="font-bold text-xs uppercase tracking-widest">{log.store?.name || 'Глобалӣ'}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8 tabular-nums">
                    <div className="flex flex-col gap-1 text-slate-500 font-medium">
                      <span className="flex items-center gap-2 text-xs"><Calendar className="w-4 h-4 text-slate-700" /> {new Date(log.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-2 text-[10px] opacity-50 uppercase tracking-widest"><Clock className="w-4 h-4 text-slate-700" /> {new Date(log.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button className="p-3 text-slate-700 hover:text-indigo-400 transition-colors hover:bg-indigo-500/5 rounded-2xl">
                      <Info className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
