'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  useAiChatMutation, 
  useSystemChatMutation, 
  useGetSystemOverviewQuery 
} from '@/store/api/analyticsApi';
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
  Package,
  Activity,
  Crown,
  ShieldAlert,
  AlertTriangle,
  Key,
  ChevronRight,
  Terminal,
  Cpu,
  History,
  LayoutDashboard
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
}

const StatWidget = ({ label, value, icon: Icon, color, trend }: any) => (
  <div className="group relative bg-card border border-border/50 rounded-xl p-4 transition-all duration-500 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
    <div className="absolute inset-0 bg-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
    <div className="flex items-start justify-between relative z-10">
      <div className="space-y-1">
        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</p>
        <h3 className={cn("text-xl font-bold tracking-tight", color)}>{value}</h3>
      </div>
      <div className={cn("p-2 rounded-lg bg-muted border border-border group-hover:border-primary/20 group-hover:bg-primary/5 transition-all duration-500", color)}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
    {trend && (
      <div className="mt-3 flex items-center gap-1.5 relative z-10">
        <span className="text-[10px] font-mono text-secondary/80">{trend}</span>
        <div className="h-[1px] flex-1 bg-border/30" />
      </div>
    )}
  </div>
);

const MessageBubble = ({ msg, isSuperAdmin }: { msg: Message, isSuperAdmin: boolean }) => {
  const isAI = msg.role === 'assistant';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(
        "flex gap-4 w-full group",
        !isAI ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar with Glow Effect */}
      <div className="relative shrink-0">
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500 relative z-10",
          !isAI 
            ? "bg-card border-border text-muted-foreground" 
            : isSuperAdmin 
              ? "bg-primary/10 border-primary/30 text-primary shadow-lg shadow-primary/10" 
              : "bg-muted border-border text-primary"
        )}>
          {!isAI ? <User className="w-5 h-5" /> : isSuperAdmin ? <Crown className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
        </div>
        {isAI && (
          <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-40 transition-opacity" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex flex-col max-w-[85%] md:max-w-[75%]",
        !isAI ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "relative px-5 py-4 rounded-2xl text-[15px] leading-relaxed transition-all duration-500",
          !isAI
            ? "bg-primary/10 border border-primary/20 text-foreground rounded-tr-none shadow-xl"
            : "bg-card/80 backdrop-blur-sm border border-border text-foreground rounded-tl-none group-hover:border-primary/20"
        )}>
          {/* Subtle Monospace Pattern for AI messages */}
          {isAI && (
            <div className="absolute top-0 right-0 p-1 opacity-10 pointer-events-none">
              <Terminal className="w-3 h-3" />
            </div>
          )}
          
          <div className="whitespace-pre-wrap">{msg.content}</div>
        </div>
        
        {/* Timestamp & Meta */}
        <div className={cn(
          "flex items-center gap-3 mt-2 px-1 text-[9px] font-mono uppercase tracking-[0.15em] text-muted-foreground transition-opacity",
          !isAI ? "flex-row-reverse" : "flex-row"
        )}>
          <span className="font-bold text-muted-foreground/80">{!isAI ? 'OPERATOR' : 'AVORX INTELLIGENCE CORE'}</span>
          <span className="w-1 h-1 bg-border rounded-full" />
          <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        </div>
      </div>
    </motion.div>
  );
};

export function AIChatClient() {
  const user = useSelector((state: RootState) => state.auth.user);
  const storeId = user?.storeId;
  const userRole = user?.role?.toUpperCase();
  const isSuperAdmin = userRole === 'SUPERADMIN';
  const isManager = userRole === 'MANAGER';

  const { data: managedStores } = useGetStoresQuery(undefined, { skip: !isManager });
  const managerStoreId = managedStores?.[0]?.id;
  const effectiveStoreId = storeId || managerStoreId;

  const { data: overview, isLoading: isOverviewLoading } = useGetSystemOverviewQuery();
  const t = useTranslations('ai');

  const superAdminWelcome = t('superAdminWelcome');
  const managerWelcome = t('managerWelcome');
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: isSuperAdmin ? superAdminWelcome : managerWelcome,
      timestamp: new Date()
    }
  ]);

  const [input, setInput] = useState('');
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [selectedModel, setSelectedModel] = useState('meta-llama/llama-3.1-405b-instruct');
  const [storeChat, { isLoading: isStoreChatLoading }] = useAiChatMutation();
  const [systemChat, { isLoading: isSystemChatLoading }] = useSystemChatMutation();
  const isLoading = isStoreChatLoading || isSystemChatLoading;
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    if (!isSuperAdmin && !effectiveStoreId) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: t('accessDenied'),
        timestamp: new Date()
      }]);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const sentInput = input;
    setInput('');

    // Prepare assistant message for streaming
    const assistantMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    }]);

    try {
      const token = localStorage.getItem('token');
      const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/ai-analytics/stream?storeId=${effectiveStoreId}&message=${encodeURIComponent(sentInput)}&model=${selectedModel}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Streaming failed');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          // SSE data format is "data: content\n\n"
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const content = line.replace('data: ', '').trim();
              if (content) {
                fullContent += content;
                setMessages(prev => prev.map(m => 
                  m.id === assistantMessageId ? { ...m, content: fullContent } : m
                ));
              }
            }
          }
        }
      }
    } catch (err: any) {
      setMessages(prev => prev.map(m => 
        m.id === assistantMessageId 
          ? { ...m, content: 'Хатогӣ дар вақти ҷараёни маълумот. Лутфан дубора кӯшиш кунед.' } 
          : m
      ));
    }
  };

  if (!mounted) return <Loading fullScreen text="Loading Core..." />;

  return (
    <div className="fixed inset-0 top-16 md:left-64 bg-background text-foreground overflow-hidden flex flex-col md:flex-row">
      {/* Sidebar: System Status & History (Desktop Only) */}
      <aside className="hidden lg:flex w-80 shrink-0 border-r border-border bg-card flex-col overflow-hidden">
        <div className="p-6 space-y-8 overflow-y-auto">
          {/* System Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h2 className="text-sm font-mono font-bold tracking-widest uppercase">{t('title')}</h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] font-mono text-slate-500 uppercase">{t('ready')} · V3.1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Context Stats */}
          {isSuperAdmin && (
            <div className="space-y-4 pt-4 border-t border-border">
              <p className="text-[9px] font-mono font-black text-muted-foreground uppercase tracking-[0.2em]">{t('systemStatus')}</p>
              <div className="grid grid-cols-1 gap-3">
                <StatWidget 
                  label="Total Assets" 
                  value={`${(overview?.totalRevenue ?? 0).toLocaleString()} TJS`} 
                  icon={TrendingUp} 
                  color="text-secondary"
                  trend="+12.5% vs LW"
                />
                <StatWidget 
                  label="Active Nodes" 
                  value={overview?.totalUsers ?? 0} 
                  icon={Users} 
                  color="text-primary"
                />
              </div>
            </div>
          )}

          {/* Prompt Shortcuts */}
          <div className="space-y-3 pt-4 border-t border-border">
            <p className="text-[9px] font-mono font-black text-muted-foreground uppercase tracking-[0.2em]">{t('diagnosticShortcuts')}</p>
            <div className="space-y-1">
              {[
                { label: t('inventoryAudit'), icon: Package },
                { label: t('salesForecast'), icon: TrendingUp },
                { label: t('customerIntelligence'), icon: Users },
                { label: t('systemOptimization'), icon: Activity }
              ].map((item) => (
                <button 
                  key={item.label} 
                  onClick={() => setInput(item.label)}
                  className="w-full text-left p-2.5 rounded-lg hover:bg-muted text-[11px] text-muted-foreground hover:text-primary transition-colors flex items-center justify-between group"
                >
                  {item.label}
                  <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-auto p-6 border-t border-border bg-background">
          <div className="flex items-center justify-between text-[8px] font-mono text-muted-foreground uppercase tracking-widest">
            <span>Encrypted Layer</span>
            <div className="flex gap-2">
              <History className="w-3 h-3 cursor-pointer hover:text-primary" />
              <LayoutDashboard className="w-3 h-3 cursor-pointer hover:text-primary" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col relative bg-background">
        {/* Top Header (Mobile Visible) */}
        <header className="h-16 shrink-0 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-xl z-20">
          <div className="flex items-center gap-4">
            <div className="lg:hidden w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
                {isSuperAdmin ? t('title') : t('subtitle')}
                {isSuperAdmin && <div className="px-1.5 py-0.5 bg-primary/10 border border-primary/30 rounded text-[8px] font-mono text-primary uppercase tracking-tighter">Root</div>}
              </h1>
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-[0.2em] hidden sm:block">{t('ready')}</p>
            </div>
          </div>

          {/* Model Selector */}
          <div className="hidden md:flex bg-muted/50 p-1 rounded-xl border border-border">
            {[
              { id: 'meta-llama/llama-3.1-405b-instruct', label: 'Llama 405B', icon: Cpu },
              { id: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5', icon: Crown },
              { id: 'google/gemini-pro-1.5', label: 'Gemini 1.5', icon: Sparkles },
            ].map(model => (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all",
                  selectedModel === model.id 
                    ? "bg-card text-primary shadow-sm border border-border" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <model.icon className="w-3 h-3" />
                {model.label}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setMessages([messages[0]])}
            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-lg transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </header>

        {/* Messages Scrolling Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 scroll-smooth scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent"
        >
          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} isSuperAdmin={isSuperAdmin} />
            ))}
            
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                </div>
                <div className="bg-card/80 backdrop-blur-sm border border-border px-5 py-4 rounded-2xl rounded-tl-none">
                  <p className="text-[10px] font-mono text-primary/50 uppercase tracking-widest mb-2">{t('thinking')}</p>
                  <div className="flex gap-2">
                    <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-pulse" />
                    <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-pulse delay-75" />
                    <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-pulse delay-150" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Input Container */}
        <div className="p-6 md:p-10 bg-gradient-to-t from-background via-background to-transparent pt-20">
          <form 
            onSubmit={handleSend}
            className="max-w-4xl mx-auto relative group"
          >
            {/* Input Background Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 rounded-3xl blur-xl opacity-0 group-focus-within:opacity-100 transition-all duration-700" />
            
            <div className="relative flex items-end gap-3 bg-card border border-border rounded-2xl p-2 pl-6 focus-within:border-primary/40 transition-all duration-500 shadow-2xl">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e as any);
                  }
                }}
                placeholder={isLoading ? t('thinking') : t('inputPlaceholder')}
                className="flex-1 bg-transparent border-none focus:ring-0 py-4 text-[15px] text-foreground placeholder:text-muted-foreground/50 resize-none min-h-[56px] max-h-32 scrollbar-none"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-0 disabled:scale-90 shadow-lg shadow-primary/20"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            {/* Hint bar */}
            <div className="flex items-center justify-center gap-4 mt-4 opacity-0 group-focus-within:opacity-100 transition-opacity duration-700">
              <div className="flex items-center gap-2 text-[9px] font-mono text-slate-600 uppercase tracking-widest">
                <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">Enter</kbd>
                <span>to transmit</span>
                <span className="mx-2">|</span>
                <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">Shift+Enter</kbd>
                <span>for newline</span>
              </div>
            </div>
          </form>
        </div>

        {/* Global Warnings */}
        <AnimatePresence>
          {apiKeyMissing && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-50"
            >
              <div className="bg-red-500/10 border border-red-500/30 backdrop-blur-xl rounded-xl p-4 flex items-center gap-4 shadow-2xl">
                <ShieldAlert className="w-6 h-6 text-red-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-bold text-red-500 uppercase tracking-wider">{t('error')}</p>
                  <p className="text-[10px] text-red-400/70">Missing valid API credentials in host environment.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
