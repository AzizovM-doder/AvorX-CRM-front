'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Code, Database, User, Calendar, Activity } from 'lucide-react';

interface LogDetailsModalProps {
  log: any;
  isOpen: boolean;
  onClose: () => void;
}

export const LogDetailsModal: React.FC<LogDetailsModalProps> = ({
  log,
  isOpen,
  onClose,
}) => {
  if (!log) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] cursor-zoom-out"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[90vh] overflow-hidden bg-slate-950 border border-white/10 rounded-[2.5rem] z-[101] shadow-2xl shadow-indigo-500/10 flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Тафсилоти Амалиёт</h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Audit Log Entry Details</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-colors border border-white/5 hover:border-white/10"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Meta Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white/[0.02] border border-white/5 p-6 rounded-3xl">
                  <div className="flex items-center gap-3 text-indigo-400 mb-2">
                    <User className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Иҷрокунанда</span>
                  </div>
                  <p className="text-sm font-bold text-white">{log.user?.name || 'Система'}</p>
                  <p className="text-[10px] text-slate-600 font-mono mt-1">{log.user?.phone || 'Internal'}</p>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-6 rounded-3xl">
                  <div className="flex items-center gap-3 text-indigo-400 mb-2">
                    <Database className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Макон / Мағоза</span>
                  </div>
                  <p className="text-sm font-bold text-white">{log.store?.name || 'Глобалӣ'}</p>
                  <p className="text-[10px] text-slate-600 font-mono mt-1">STORE_ID: {log.storeId || 'N/A'}</p>
                </div>
                <div className="bg-white/[0.02] border border-white/5 p-6 rounded-3xl">
                  <div className="flex items-center gap-3 text-indigo-400 mb-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Вақти Амалиёт</span>
                  </div>
                  <p className="text-sm font-bold text-white">{new Date(log.createdAt).toLocaleString()}</p>
                  <p className="text-[10px] text-slate-600 font-mono mt-1">TIMESTAMP: {new Date(log.createdAt).getTime()}</p>
                </div>
              </div>

              {/* Action Info */}
              <div className="bg-indigo-500/5 border border-indigo-500/10 p-6 rounded-3xl">
                <div className="flex items-center gap-3 text-indigo-400 mb-4">
                  <Code className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Метод ва Эндпоинт</span>
                </div>
                <div className="bg-black/40 border border-white/5 rounded-2xl p-4 font-mono text-xs text-indigo-300">
                  {log.action}
                </div>
              </div>

              {/* Data Diff */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Before */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ҳолати Қаблӣ (Before)</span>
                  </div>
                  <div className="bg-black/40 border border-white/5 rounded-[2rem] p-6 font-mono text-[11px] overflow-x-auto text-slate-400 min-h-[200px]">
                    <pre>{JSON.stringify(log.before, null, 2) || 'null'}</pre>
                  </div>
                </div>

                {/* After */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Ҳолати Нав (After)</span>
                  </div>
                  <div className="bg-indigo-500/[0.02] border border-indigo-500/10 rounded-[2rem] p-6 font-mono text-[11px] overflow-x-auto text-slate-300 min-h-[200px]">
                    <pre>{JSON.stringify(log.after, null, 2) || 'null'}</pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-8 bg-white/[0.01] border-t border-white/5 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-2xl text-xs font-black text-white uppercase tracking-widest transition-all"
              >
                Пӯшидан
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
