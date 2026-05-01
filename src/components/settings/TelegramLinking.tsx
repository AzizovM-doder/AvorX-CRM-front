'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  RefreshCcw, 
  Bell, 
  TrendingUp, 
  Package, 
  FileText,
  Zap,
  ShieldCheck,
  Smartphone,
  QrCode
} from 'lucide-react';
import { useGetTelegramLinkQuery, useGetMeQuery } from '@/store/api/usersApi';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';

export const TelegramLinking: React.FC = () => {
  const { data: user, refetch: refetchUser } = useGetMeQuery();
  const { data: linkData, isLoading, isError, refetch: refetchLink } = useGetTelegramLinkQuery();
  const [isLinking, setIsLinking] = useState(false);

  const isConnected = !!user?.telegramChatId;

  // Poll for connection status if we just clicked the link
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLinking && !isConnected) {
      interval = setInterval(() => {
        refetchUser();
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLinking, isConnected, refetchUser]);

  const handleLinkClick = () => {
    if (linkData?.botUrl) {
      window.open(linkData.botUrl, '_blank');
      setIsLinking(true);
      toast.info('Бот дар равзанаи нав кушода шуд', {
        description: 'Лутфан дар Telegram тугмаи START-ро пахш кунед'
      });
    } else {
      toast.error('Хатогӣ ҳангоми дарёфти пайванд');
    }
  };

  const features = [
    { 
      title: 'Фурӯшҳо', 
      desc: 'Огоҳиномаи фаврӣ дар бораи ҳар як савдо', 
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    },
    { 
      title: 'Анбор', 
      desc: 'Назорат ва огоҳӣ аз камшавии мол', 
      icon: Package,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10'
    },
    { 
      title: 'Ҳисобот', 
      desc: 'Ҷамъбасти рӯзонаи маблағ ва фурӯш', 
      icon: FileText,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10'
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Smartphone className="w-5 h-5 text-foreground" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground tracking-tight">Интегратсия бо Telegram</h3>
            <p className="text-sm text-muted-foreground">Бизнеси худро аз ҳар куҷо назорат кунед</p>
          </div>
        </div>
      </header>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative overflow-hidden rounded-3xl border border-border bg-card/40 backdrop-blur-2xl p-8"
      >
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-indigo-600/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-muted/50 border border-border">
                <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'}`} />
                <span className={`text-[10px] font-bold uppercase tracking-widest ${isConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isConnected ? 'Ҳисоб пайваст аст' : 'Интизори пайвастшавӣ'}
                </span>
              </div>
              
              <h4 className="text-2xl md:text-3xl font-black text-foreground leading-tight">
                {isConnected 
                  ? 'Табрик! Огоҳиномаҳо фаъол шудаанд' 
                  : 'Бизнеси худро ба Telegram пайваст кунед'}
              </h4>
              
              <p className="text-muted-foreground text-base leading-relaxed">
                {isConnected 
                  ? 'Шумо ҳоло огоҳиномаҳои фаврӣ ва ҳисоботи ҳаррӯзаи бизнеси худро мустақиман дар телефони худ мегиред.' 
                  : 'Бо пахши тугмаи зер ботро оғоз намоед ва START-ро пахш кунед. Пайвастшавӣ камтар аз 10 сония вақт мегирад.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 items-center pt-2">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="w-4 h-4" /> Пайвасти бехатар
              </div>
              <div className="w-1 h-1 rounded-full bg-muted" />
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Zap className="w-4 h-4" /> Фаъолсозии фаврӣ
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="bg-muted/30 border border-border rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
              {!isConnected ? (
                <>
                  <button
                    onClick={handleLinkClick}
                    disabled={isLoading}
                    className="group relative w-full flex items-center justify-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-extrabold rounded-xl transition-all duration-300 shadow-xl shadow-blue-600/30 active:scale-[0.98] overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                    {isLoading ? (
                      <RefreshCcw className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        Пайваст кардан
                      </>
                    )}
                  </button>

                  {!isLoading && linkData?.botUrl && (
                    <div className="flex flex-col items-center gap-3 pt-2">
                      <div className="p-3 bg-white rounded-2xl border-4 border-white shadow-2xl">
                        <QRCodeSVG 
                          value={linkData.botUrl} 
                          size={120}
                          level="H"
                          includeMargin={false}
                        />
                      </div>
                      <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-2">
                        <QrCode className="w-3 h-3" /> Скан бо камера
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">
                    <span className="w-8 h-[1px] bg-muted" />
                    @AvorXBot
                    <span className="w-8 h-[1px] bg-muted" />
                  </div>
                </>
              ) : (
                <button
                  onClick={() => refetchLink()}
                  className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-muted/80 hover:bg-muted text-foreground font-bold rounded-xl transition-all duration-300 border border-border active:scale-[0.98]"
                >
                  <RefreshCcw className="w-5 h-5" />
                  Санҷиши ҳолат
                </button>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isLinking && !isConnected && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-8 pt-8 border-t border-border"
            >
              <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-5 flex gap-5 items-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-400 blur-md opacity-20 animate-pulse" />
                  <div className="relative p-3 bg-blue-600/30 rounded-xl">
                    <RefreshCcw className="w-5 h-5 text-blue-400 animate-spin" />
                  </div>
                </div>
                <div className="flex-1">
                  <h5 className="text-sm font-black text-foreground mb-1">Интизори пахши тугмаи START...</h5>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Мо пайвасти шуморо месанҷем. Пас аз пахши <b>START</b> дар бот, ин саҳифа худкор навсозӣ мешавад.
                  </p>
                </div>
                <button 
                  onClick={() => refetchUser()}
                  className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all"
                >
                  Санҷиш
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {features.map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + (i * 0.1) }}
            className="group p-6 rounded-2xl border border-border bg-card/30 hover:bg-card/50 hover:border-border transition-all duration-300"
          >
            <div className={`p-3 ${item.bg} ${item.color} rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform`}>
              <item.icon className="w-5 h-5" />
            </div>
            <h5 className="text-lg font-bold text-foreground mb-2">{item.title}</h5>
            <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-muted-foreground transition-colors">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
