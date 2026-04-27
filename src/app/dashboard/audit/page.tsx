'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useGetAuditLogsQuery, AuditLog } from '@/store/api/auditApi';
import { 
  ShieldAlert, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  User as UserIcon,
  Database,
  Eye,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AuditLogPage() {
  const [page, setPage] = useState(0);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const limit = 20;

  const { data, isLoading } = useGetAuditLogsQuery({
    limit,
    offset: page * limit,
  });

  const logs = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-blue-500" />
              Аудити Система
            </h1>
            <p className="text-slate-500 mt-1">Назорати тағйирот ва амният</p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/40 border border-slate-800 p-2 rounded-2xl">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              Live Monitoring
            </div>
          </div>
        </header>

        <div className="grid grid-cols-12 gap-8">
          {/* Logs Table */}
          <div className={cn("transition-all duration-500", selectedLog ? "col-span-7" : "col-span-12")}>
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-950/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <th className="px-6 py-4">Вақт</th>
                    <th className="px-6 py-4">Корбар</th>
                    <th className="px-6 py-4">Амал</th>
                    <th className="px-6 py-4">Объект</th>
                    <th className="px-6 py-4 text-right">Тафсилот</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-600">Loading logs...</td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-600">Ҳеҷ амалиёт ёфт нашуд</td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr 
                        key={log.id} 
                        onClick={() => setSelectedLog(log)}
                        className={cn(
                          "hover:bg-slate-800/20 transition-colors cursor-pointer group",
                          selectedLog?.id === log.id && "bg-blue-500/5"
                        )}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-xs text-slate-300">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {new Date(log.createdAt).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                              {log.user?.name.charAt(0)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-200">{log.user?.name}</span>
                              <span className="text-[10px] text-slate-500">{log.user?.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tighter",
                            log.action === 'CREATE' ? "bg-emerald-500/10 text-emerald-500" :
                            log.action === 'UPDATE' ? "bg-blue-500/10 text-blue-500" :
                            "bg-red-500/10 text-red-500"
                          )}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Database className="w-3 h-3 text-slate-500" />
                            <span className="text-xs font-bold text-slate-400">{log.entity}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 hover:bg-slate-800 rounded-xl transition-colors">
                            <Eye className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="px-6 py-4 bg-slate-950/30 flex items-center justify-between border-t border-slate-800">
                <span className="text-xs text-slate-500">
                  Намоиши {logs.length} аз {total} амалиёт
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={page === 0}
                    onClick={() => setPage(p => p - 1)}
                    className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs font-bold text-slate-300 px-2">{page + 1} / {totalPages || 1}</span>
                  <button 
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(p => p + 1)}
                    className="p-2 hover:bg-slate-800 rounded-lg disabled:opacity-30 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Diff Viewer (Right Sidebar) */}
          {selectedLog && (
            <div className="col-span-5 animate-in slide-in-from-right duration-500">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sticky top-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-white">Тафсилоти Тағйирот</h3>
                  <button 
                    onClick={() => setSelectedLog(null)}
                    className="text-xs text-slate-500 hover:text-white"
                  >
                    Пӯшидан
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800/50">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Объект ID</label>
                    <code className="text-xs text-blue-400 break-all">{selectedLog.entityId}</code>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Пеш аз (Before)</label>
                      <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800/50 overflow-auto max-h-[300px]">
                        <pre className="text-[10px] text-red-400/80">
                          {JSON.stringify(selectedLog.before, null, 2)}
                        </pre>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Баъд аз (After)</label>
                      <div className="bg-slate-950 rounded-2xl p-4 border border-blue-500/20 overflow-auto max-h-[300px]">
                        <pre className="text-[10px] text-emerald-400/80">
                          {JSON.stringify(selectedLog.after, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Масъул</p>
                      <p className="text-sm font-bold text-slate-200">{selectedLog.user?.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
