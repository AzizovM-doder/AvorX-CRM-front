'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  useGetSystemOverviewQuery 
} from '@/store/api/analyticsApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { 
  User, 
  Send, 
  Loader2, 
  Sparkles, 
  Users,
  TrendingUp,
  Store,
  Package,
  Activity,
  Crown,
  ChevronRight,
  Terminal,
  Cpu,
  Zap,
  Globe,
  Settings,
  RefreshCw,
  Search,
  MessageSquare,
  Waves,
  BrainCircuit,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Loading } from '@/components/ui/Loading';
import { useTranslations } from 'next-intl';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  error?: boolean;
}

const MODELS = [
  { id: 'meta-llama/llama-3.1-405b-instruct', label: 'LLAMA 405B', icon: Zap, color: 'text-amber-400', glow: 'shadow-amber-500/20' },
  { id: 'anthropic/claude-3.5-sonnet', label: 'CLAUDE 3.5', icon: Crown, color: 'text-purple-400', glow: 'shadow-purple-500/20' },
  { id: 'google/gemini-pro-1.5', label: 'GEMINI 1.5', icon: Globe, color: 'text-blue-400', glow: 'shadow-blue-500/20' },
  { id: 'mistralai/pixtral-12b', label: 'PIXTRAL', icon: BrainCircuit, color: 'text-emerald-400', glow: 'shadow-emerald-500/20' },
];

const StatWidget = ({ label, value, icon: Icon, color }: any) => (
  <motion.div 
    whileHover={{ scale: 1.02, y: -2 }}
    className="relative overflow-hidden group bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-2xl p-4 transition-all duration-500"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="flex items-center gap-4 relative z-10">
      <div className={cn("p-2.5 rounded-xl bg-white/5 border border-white/5 shadow-inner", color)}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-[8px] font-mono font-bold uppercase tracking-[0.3em] text-muted-foreground/50">{label}</p>
        <h3 className="text-sm font-bold text-white tracking-tight">{value}</h3>
      </div>
    </div>
  </motion.div>
);

const MessageBubble = ({ msg, isSuperAdmin }: { msg: Message, isSuperAdmin: boolean }) => {
  const isAI = msg.role === 'assistant';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex gap-5 w-full",
        !isAI ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar Section */}
      <div className="relative shrink-0 mt-1">
        <div className={cn(
          "w-11 h-11 rounded-2xl flex items-center justify-center border-2 transition-all duration-700 shadow-2xl",
          !isAI 
            ? "bg-slate-900 border-white/10 text-white" 
            : isSuperAdmin 
              ? "bg-amber-500/10 border-amber-500/20 text-amber-500" 
              : "bg-blue-500/10 border-blue-500/20 text-blue-400"
        )}>
          {!isAI ? <Fingerprint className="w-5 h-5" /> : isSuperAdmin ? <Crown className="w-5 h-5" /> : <BrainCircuit className="w-5 h-5" />}
        </div>
        {isAI && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#0a0a0c] shadow-lg" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex flex-col max-w-[80%] md:max-w-[65%]",
        !isAI ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "relative px-7 py-5 rounded-[2rem] text-[15px] leading-[1.6] transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.3)]",
          !isAI
            ? "bg-primary text-primary-foreground rounded-tr-none font-medium"
            : msg.error 
              ? "bg-red-500/10 border border-red-500/20 text-red-400 font-mono"
              : "bg-white/[0.04] backdrop-blur-3xl border border-white/10 text-slate-200 rounded-tl-none"
        )}>
          {isAI && msg.model && (
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/5 text-[9px] font-mono text-muted-foreground/40 uppercase tracking-[0.25em]">
              <Terminal className="w-3 h-3 text-primary/60" />
              <span>Node: {msg.model.split('/')[1]?.toUpperCase() || 'CORE'}</span>
              <span className="ml-auto flex items-center gap-1">
                <Waves className="w-2.5 h-2.5 animate-pulse" />
                Live
              </span>
            </div>
          )}
          
          <div className="whitespace-pre-wrap">{msg.content}</div>
        </div>
        
        {/* Meta Data */}
        <div className={cn(
          "flex items-center gap-4 mt-3 px-2 text-[9px] font-mono uppercase tracking-[0.3em] text-white/20",
          !isAI ? "flex-row-reverse" : "flex-row"
        )}>
          <span className="font-black text-white/40">{!isAI ? 'USER_ID: OPERATOR' : 'SYS_ID: AVORX_CORE'}</span>
          <span className="w-1.5 h-[1px] bg-white/10" />
          <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>
      </div>
    </motion.div>
  );
};

export function AIChatClient() {
  const user = useSelector((state: RootState) => state.auth.user);
  const userRole = user?.role?.toUpperCase();
  const isSuperAdmin = userRole === 'SUPERADMIN';
  const isManager = userRole === 'MANAGER';

  const { data: managedStores } = useGetStoresQuery(undefined, { skip: !isManager });
  const effectiveStoreId = user?.storeId || managedStores?.[0]?.id;

  const { data: overview } = useGetSystemOverviewQuery();
  const t = useTranslations('ai');
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: isSuperAdmin ? t('superAdminWelcome') : t('managerWelcome'),
      timestamp: new Date(),
      model: 'AVORX-INITIAL-BOOT'
    }
  ]);

  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, isStreaming, scrollToBottom]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const sentInput = input;
    setInput('');
    setIsStreaming(true);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      model: selectedModel
    }]);

    let buffer = '';
    let fullContent = '';

    try {
      const token = localStorage.getItem('token');
      const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/ai-analytics/stream?storeId=${effectiveStoreId || ''}&message=${encodeURIComponent(sentInput)}&model=${selectedModel}`;
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Network response failure');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() || '';

          for (const block of blocks) {
            const lines = block.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6).trim();
                if (data) {
                  fullContent += data;
                  setMessages(prev => prev.map(m => 
                    m.id === assistantMessageId ? { ...m, content: fullContent } : m
                  ));
                }
              }
            }
          }
        }
      }
    } catch (err: any) {
      setMessages(prev => prev.map(m => 
        m.id === assistantMessageId 
          ? { ...m, content: 'SYS_ERR: Connection to AI Core lost. Primary token limit or network failure detected. Retrying with fallback node...', error: true } 
          : m
      ));
    } finally {
      setIsStreaming(false);
    }
  };

  if (!mounted) return <Loading fullScreen text="Synchronizing Intelligence Layers..." />;

  return (
    <div className="fixed inset-0 top-16 md:left-64 bg-[#0a0a0c] text-slate-200 overflow-hidden flex flex-col md:flex-row font-sans">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(59,130,246,0.08),transparent_40%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(139,92,246,0.08),transparent_40%)] pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      {/* Sidebar: Intelligence Hub */}
      <aside className="hidden xl:flex w-[320px] shrink-0 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex-col overflow-hidden relative z-10">
        <div className="p-8 space-y-10 h-full flex flex-col">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-tr from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                <BrainCircuit className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#0a0a0c] animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-black font-mono tracking-[0.2em] text-white uppercase">AvorX Intelligence</h2>
              <p className="text-[9px] font-mono text-white/30 mt-1 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1 h-1 bg-emerald-500 rounded-full" />
                Neural Links Active
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.4em]">Environmental Data</p>
            <div className="grid gap-4">
              <StatWidget label="Total Enterprise Revenue" value={`${(overview?.totalRevenue ?? 0).toLocaleString()} TJS`} icon={TrendingUp} color="text-emerald-400" />
              <StatWidget label="Integrated Store Units" value={overview?.totalUsers ?? 0} icon={Store} color="text-blue-400" />
            </div>
          </div>

          <div className="space-y-4 pt-8 border-t border-white/5 flex-1 overflow-y-auto">
            <p className="text-[10px] font-mono font-black text-white/20 uppercase tracking-[0.4em]">Rapid Directives</p>
            <div className="grid gap-3">
              {[
                { label: t('inventoryAudit'), icon: Package },
                { label: t('salesForecast'), icon: TrendingUp },
                { label: t('systemOptimization'), icon: Settings }
              ].map((item) => (
                <button 
                  key={item.label}
                  onClick={() => setInput(item.label)}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-[12px] hover:bg-white/5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all group"
                >
                  <div className="p-2 rounded-lg bg-white/5 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-400 group-hover:text-white transition-colors font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Interface */}
      <main className="flex-1 flex flex-col relative z-20 overflow-hidden bg-black/20">
        {/* Futuristic Header */}
        <header className="h-24 shrink-0 border-b border-white/5 bg-black/60 backdrop-blur-2xl flex items-center justify-between px-10">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-primary" />
                <h1 className="text-sm font-black text-white tracking-[0.2em] uppercase font-mono">
                  {isSuperAdmin ? 'Strategic Command' : 'Operational Assistant'}
                </h1>
              </div>
              <p className="text-[10px] font-mono text-white/20 tracking-[0.3em] mt-1 uppercase">Level 4 Multi-Model Synchronization</p>
            </div>
          </div>

          {/* Model Hub */}
          <div className="hidden lg:flex bg-white/[0.03] p-1.5 rounded-2xl border border-white/10 shadow-inner">
            {MODELS.map(model => (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={cn(
                  "flex items-center gap-3 px-5 py-2.5 rounded-xl text-[10px] font-black transition-all duration-500 relative group overflow-hidden",
                  selectedModel === model.id 
                    ? "bg-white/10 text-white shadow-2xl" 
                    : "text-white/30 hover:text-white hover:bg-white/[0.05]"
                )}
              >
                <model.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", model.color)} />
                <span className="relative z-10 tracking-[0.1em]">{model.label}</span>
                {selectedModel === model.id && (
                  <motion.div layoutId="active-bg" className={cn("absolute inset-0 bg-gradient-to-r opacity-10", model.color.replace('text-', 'bg-'))} />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="h-8 w-px bg-white/5 mx-2" />
            <button onClick={() => setMessages([messages[0]])} className="p-3 rounded-xl bg-white/5 border border-white/5 text-white/30 hover:text-red-400 hover:bg-red-400/10 hover:border-red-400/20 transition-all">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Messaging Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 md:p-14 space-y-14 scroll-smooth">
          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} isSuperAdmin={isSuperAdmin} />
            ))}
            
            {isStreaming && messages[messages.length-1].content === '' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-6">
                <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/5 animate-pulse" />
                <div className="space-y-3">
                  <div className="h-4 w-48 bg-white/5 rounded-full animate-pulse" />
                  <div className="h-20 w-80 bg-white/5 rounded-[2rem] animate-pulse" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Neural Input Interface */}
        <div className="p-10 md:p-14 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/90 to-transparent">
          <form onSubmit={handleSend} className="max-w-5xl mx-auto relative group">
            <div className="absolute -inset-2 bg-primary/20 rounded-[3rem] blur-3xl opacity-0 group-focus-within:opacity-100 transition-all duration-1000" />
            
            <div className="relative bg-[#121215]/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-4 flex items-end gap-4 focus-within:border-primary/50 focus-within:bg-[#15151a] transition-all duration-500 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              <div className="h-14 w-14 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                <Terminal className="w-6 h-6 text-white/20" />
              </div>
              
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend(e as any))}
                placeholder="Initiate strategic query or command..."
                className="flex-1 bg-transparent border-none focus:ring-0 py-4 px-2 text-[16px] text-white placeholder:text-white/10 resize-none min-h-[60px] max-h-48 scrollbar-none"
              />
              
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className="h-16 w-16 rounded-[2rem] bg-primary text-white flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-20 transition-all shadow-[0_10px_30px_rgba(59,130,246,0.3)] relative overflow-hidden"
              >
                {isStreaming ? <Loader2 className="w-7 h-7 animate-spin" /> : <Send className="w-7 h-7" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-10 mt-6 text-[10px] font-mono text-white/10 uppercase tracking-[0.4em] pointer-events-none">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/20" />
                ENCRYPTION: AES-256
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500/20" />
                LATENCY: &lt;45MS
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
