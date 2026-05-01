'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  ShieldCheck, 
  User, 
  Store, 
  Calendar,
  Info,
  Clock,
  ChevronLeft,
  ChevronRight,
  Database
} from 'lucide-react';
import { useGetAuditLogsQuery } from '@/store/api/superadminApi';
import { AuditLogFilters } from '@/components/superadmin/AuditLogFilters';
import { LogDetailsModal } from '@/components/superadmin/LogDetailsModal';

export default function AuditLogsPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // State for filtering and pagination
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    storeId: undefined,
    userId: undefined,
    entity: undefined,
    action: undefined,
    startDate: undefined,
    endDate: undefined,
  });

  // State for details modal
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Route Protection
  useEffect(() => {
    if (user && user.role !== 'SUPERADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const { data, isLoading, isFetching } = useGetAuditLogsQuery({ 
    page, 
    limit: 15,
    ...filters 
  });

  if (!user || user.role !== 'SUPERADMIN') return null;

  const handleOpenDetails = (log: any) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  const clearFilters = () => {
    setFilters({
      storeId: undefined,
      userId: undefined,
      entity: undefined,
      action: undefined,
      startDate: undefined,
      endDate: undefined,
    });
    setPage(1);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase font-space">Таърихи Система</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">Шаффофияти Таърихӣ / Глобалӣ</p>
            <div className="w-1 h-1 rounded-full bg-muted" />
            <p className="text-indigo-400 font-black uppercase tracking-[0.2em] text-[10px]">
              {data?.meta.total || 0} Сабтҳо
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-6 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl self-start">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Ҳолати Муҳофизат</span>
        </div>
      </div>

      {/* Filters Section */}
      <AuditLogFilters 
        filters={filters} 
        setFilters={setFilters} 
        onClear={clearFilters} 
      />

      {/* Table Section */}
      <div className="bg-muted/30 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-md shadow-2xl relative">
        {isFetching && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-muted/30 text-muted-foreground font-black tracking-[0.2em] uppercase text-[10px]">
              <tr>
                <th className="px-10 py-6">Амалиёт ва Объект</th>
                <th className="px-10 py-6">Иҷрокунанда</th>
                <th className="px-10 py-6">Макон</th>
                <th className="px-10 py-6">Вақт</th>
                <th className="px-10 py-6 text-right">Амал</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-10 py-10"><div className="h-6 bg-muted/30 rounded-xl w-full" /></td>
                  </tr>
                ))
              ) : (data?.items?.length || 0) === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-20">
                      <Database className="w-12 h-12 text-muted-foreground" />
                      <span className="text-muted-foreground italic font-medium uppercase tracking-widest text-xs">
                        Ягон сабти таърихӣ ёфт нашуд.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : data?.items?.map((log: any) => (
                <tr key={log.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-10 py-8">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-foreground group-hover:text-indigo-400 transition-colors uppercase tracking-tight text-sm truncate max-w-[250px]">{log.action}</span>
                        <span className="text-[9px] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-lg text-indigo-400 font-black tracking-widest">{log.entity}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase truncate max-w-[300px]">ID: {log.entityId}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-card border border-border flex items-center justify-center group-hover:border-indigo-500/30 transition-colors">
                        <User className="w-4 h-4 text-muted-foreground group-hover:text-indigo-400" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-foreground font-bold text-sm tracking-tight">{log.user?.name || 'Система'}</span>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">{log.user?.phone || 'Дохилӣ'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Store className="w-4 h-4 text-muted-foreground" />
                      <span className="font-bold text-xs uppercase tracking-widest">{log.store?.name || 'Глобалӣ'}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8 tabular-nums">
                    <div className="flex flex-col gap-1 text-muted-foreground font-medium">
                      <span className="flex items-center gap-2 text-xs"><Calendar className="w-4 h-4 text-slate-700" /> {new Date(log.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-2 text-[10px] opacity-50 uppercase tracking-widest"><Clock className="w-4 h-4 text-slate-700" /> {new Date(log.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button 
                      onClick={() => handleOpenDetails(log)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-[10px] font-black text-indigo-400 hover:text-foreground transition-all hover:bg-indigo-500 bg-indigo-500/10 border border-indigo-500/20 rounded-xl uppercase tracking-widest"
                    >
                      <Info className="w-4 h-4" />
                      Тафсилот
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.meta.totalPages > 1 && (
          <div className="px-10 py-8 bg-muted/30 border-t border-border flex items-center justify-between">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              Саҳифаи {data.meta.page} аз {data.meta.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="w-10 h-10 rounded-xl bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-20 disabled:cursor-not-allowed border border-border transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                disabled={page === data.meta.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="w-10 h-10 rounded-xl bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-20 disabled:cursor-not-allowed border border-border transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <LogDetailsModal 
        log={selectedLog} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
