'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

import { useAiChatMutation, useSystemChatMutation, useGetSystemOverviewQuery } from '@/store/api/analyticsApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { 
  Bot, 
  User, 
  Send, 
  Loader2, 
  Sparkles, 
  Trash2,
  Users,
  TrendingUp,
  Store,
  Activity,
  Crown,
  ShieldAlert,
  AlertTriangle,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// ── SuperAdmin System Overview Widgets ──────────────────────────────
function SystemOverviewWidgets() {
  const { data: overview, isLoading } = useGetSystemOverviewQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 bg-card/40 border border-border rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  const stats = [
    { label: 'Корбарон', value: overview?.totalUsers ?? 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Даромади умумӣ', value: `${(overview?.totalRevenue ?? 0).toLocaleString()} TJS`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Ҳамаи фурӯшҳо', value: overview?.totalTransactions ?? 0, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Мағозаҳо', value: overview?.topStores?.length ?? 0, icon: Store, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  ];

  return (
    <div className="space-y-3 mb-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`p-4 rounded-2xl border ${s.bg} flex items-center gap-3`}>
            <s.icon className={`w-5 h-5 shrink-0 ${s.color}`} />
            <div>
              <div className={`text-lg font-space font-black ${s.color}`}>{s.value}</div>
              <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Top stores & users */}
      {overview && (overview.topStores.length > 0 || overview.topUsers.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {overview.topStores.length > 0 && (
            <div className="bg-card/40 border border-border rounded-2xl p-4">
              <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                <Crown className="w-3 h-3 text-amber-500" /> Беҳтарин мағозаҳо
              </div>
              <div className="space-y-2">
                {overview.topStores.slice(0, 3).map((store, i) => (
                  <div key={store.id} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-medium truncate">{i + 1}. {store.name}</span>
                    <span className="text-xs font-black text-amber-500 shrink-0 ml-2">{store.revenue.toLocaleString()} TJS</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {overview.topUsers.length > 0 && (
            <div className="bg-card/40 border border-border rounded-2xl p-4">
              <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                <Activity className="w-3 h-3 text-emerald-500" /> Фаъолтарин корбарон
              </div>
              <div className="space-y-2">
                {overview.topUsers.slice(0, 3).map((u, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-medium truncate">{i + 1}. {u.name}</span>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      u.role === 'SUPERADMIN' ? 'bg-amber-500/20 text-amber-400' :
                      u.role === 'MANAGER' ? 'bg-blue-500/20 text-blue-400' : 'bg-muted text-muted-foreground'
                    }`}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────
export default function AIChatPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const storeId = user?.storeId;
  const isSuperAdmin = user?.role === 'SUPERADMIN';
  const isManager = user?.role === 'MANAGER';

  // Managers own stores (no storeId in JWT) — fetch their first store
  const { data: managedStores } = useGetStoresQuery(undefined, { skip: !isManager });
  const managerStoreId = managedStores?.[0]?.id;

  // Effective store ID: seller uses storeId from JWT, manager uses their first managed store
  const effectiveStoreId = storeId ?? managerStoreId;

  const superAdminWelcome = 'Салом, Админи Асосӣ! Ман ёвари стратегии AI-и AvorX ҳастам. Ман маълумоти пурраи тамоми системаро дорам — ҳамаи мағозаҳо, менеҷерон, фурӯшандагон ва амалиётҳо. Чӣ тавр метавонам ба шумо кӯмак кунам? Масалан: "Кадом мағоза беҳтар кор мекунад?" ё "Корбарони фаъол кистанд?"';
  const managerWelcome = 'Салом! Ман ёвари ҳуши сунъии AvorX ҳастам. Ман маълумоти мағозаи шуморо медонам ва метавонам ба саволҳои шумо дар бораи фурӯш, анбор ва фоида ҷавоб диҳам. Чӣ тавр метавонам ба шумо кӯмак кунам?';
  
  // Check if AI is configured (API key missing warning)
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: isSuperAdmin ? superAdminWelcome : managerWelcome,
      timestamp: new Date()
    }
  ]);

  const [input, setInput] = useState('');
  const [storeChat, { isLoading: isStoreChatLoading }] = useAiChatMutation();
  const [systemChat, { isLoading: isSystemChatLoading }] = useSystemChatMutation();
  const isLoading = isStoreChatLoading || isSystemChatLoading;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { 
    setMounted(true); 
    // Check for API key error in first message
    const checkApiKey = async () => {
      try {
        if (isSuperAdmin) {
          const result = await systemChat({ message: 'test' }).unwrap();
          if (result.message?.includes('API key missing')) {
            setApiKeyMissing(true);
          }
        } else if (storeId) {
          const result = await storeChat({ storeId, message: 'test' }).unwrap();
          if (result.message?.includes('API key missing')) {
            setApiKeyMissing(true);
          }
        }
      } catch {
        // Ignore test errors
      }
    };
    checkApiKey();
  }, []);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    if (!isSuperAdmin && !isManager && !storeId) return;


    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const sentInput = input;
    setInput('');

    try {
      let response: { message: string };

      if (isSuperAdmin) {
        response = await systemChat({ message: sentInput }).unwrap();
      } else {
        response = await storeChat({ storeId: effectiveStoreId!, message: sentInput }).unwrap();
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date()
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Бубахшед, дар вақти иртибот бо AI хатогӣ рӯй дод. Лутфан дубора кӯшиш кунед.',
        timestamp: new Date()
      }]);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: isSuperAdmin ? superAdminWelcome : managerWelcome,
      timestamp: new Date()
    }]);
  };

  const isInputDisabled = isLoading || (!isSuperAdmin && !isManager && !storeId);


  if (!mounted) {
    return (
      <>
        <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
        {/* API Key Warning */}
        {apiKeyMissing && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-red-500" />
                <h3 className="font-bold text-red-500">AI Configuration Required</h3>
              </div>
              <p className="text-sm text-red-400/80 mt-1">
                AI Chat requires a Google Gemini API key. Please set the <code className="bg-red-500/10 px-1.5 py-0.5 rounded text-red-500 font-mono text-xs">GOOGLE_AI_API_KEY</code> environment variable in your backend <code className="bg-red-500/10 px-1.5 py-0.5 rounded text-red-500 font-mono text-xs">.env</code> file.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Get your API key at: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-amber-500 hover:underline">Google AI Studio</a>
              </p>
            </div>
          </div>
        )}
        
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
              {isSuperAdmin ? (
                <Crown className="text-amber-500 w-8 h-8" />
              ) : (
                <Bot className="text-amber-500 w-8 h-8" />
              )}
              {mounted && isSuperAdmin ? 'Enterprise AI' : 'AI Чат'}
            </h1>
            <p className="text-muted-foreground text-sm mt-1 font-medium uppercase tracking-widest">
              {mounted && isSuperAdmin
                ? 'AvorX Strategic Command Intelligence'
                : 'AvorX Business Intelligence Assistant'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {mounted && isSuperAdmin && (
              <div className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Enterprise Mode</span>
              </div>
            )}
            <button
              onClick={clearChat}
              className="p-3 text-muted-foreground hover:text-red-400 hover:bg-red-400/5 rounded-2xl transition-all border border-border"
              title="Тоза кардани чат"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* SuperAdmin: system overview widgets */}
        {mounted && isSuperAdmin && <SystemOverviewWidgets />}

        {/* Chat Container */}
        <div className="flex-1 bg-card/40 border border-border rounded-3xl backdrop-blur-sm overflow-hidden flex flex-col min-h-0">
          {/* Messages Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-industrial"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "flex gap-4 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border",
                    msg.role === 'user'
                      ? "bg-muted border-border"
                      : isSuperAdmin ? "bg-amber-500/20 border-amber-500/30" : "bg-amber-500/10 border-amber-500/20"
                  )}>
                    {msg.role === 'user' ? (
                      <User size={20} className="text-muted-foreground" />
                    ) : (
                      isSuperAdmin ? <Crown size={20} className="text-amber-400" /> : <Bot size={20} className="text-amber-500" />
                    )}
                  </div>

                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'user'
                      ? "bg-amber-500 text-white font-bold shadow-lg shadow-amber-500/10 rounded-tr-none"
                      : "bg-background/50 border border-border text-foreground rounded-tl-none"
                  )}>
                    {msg.content}
                    <div className={cn(
                      "text-[9px] mt-2 font-bold uppercase tracking-tighter opacity-50",
                      msg.role === 'user' ? "text-white" : "text-muted-foreground"
                    )}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Loader2 size={20} className="text-amber-500 animate-spin" />
                  </div>
                  <div className="bg-background/50 border border-border p-4 rounded-2xl rounded-tl-none">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-amber-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-border bg-background/50 shrink-0">
            <form onSubmit={handleSend} className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isLoading
                    ? "AI ҷавоб омода карда истодааст..."
                    : mounted && isSuperAdmin
                    ? "Савол диҳед: \"Беҳтарин мағоза?\" ё \"Кадом менеҷер фаъол аст?\""
                    : "Саволи худро нависед (м: Фурӯши имрӯза чанд шуд?)"
                }
                disabled={isInputDisabled}
                className="w-full bg-card border border-border rounded-2xl py-4 pl-6 pr-14 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500/50 transition-all disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isInputDisabled}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:opacity-0 disabled:scale-90"
              >
                <Send size={18} />
              </button>
            </form>
            <div className="mt-3 flex items-center justify-center gap-4 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1">
                <Sparkles size={10} className="text-amber-500" />
                {mounted && isSuperAdmin ? 'Enterprise Context · System-Wide' : 'Powered by Gemini · Store Context Aware'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
