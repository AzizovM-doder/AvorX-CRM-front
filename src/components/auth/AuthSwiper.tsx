'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginMutation, useRegisterMutation } from '@/store/api/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { Lock, Phone, ArrowRight, Loader2, User, ShieldCheck, Zap, Cog } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type AuthMode = 'login' | 'register';

/* ── Mechanical Spring Configuration — fluid yet snappy ── */
const mechanicalSpring = {
  type: 'spring' as const,
  stiffness: 80,
  damping: 20,
  mass: 1,
  restDelta: 0.001
};

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2
    }
  }
};

const itemSlide = {
  hidden: { opacity: 0, x: -20, filter: 'blur(10px)' },
  show: { 
    opacity: 1, 
    x: 0, 
    filter: 'blur(0px)',
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 }
  }
};

/* ══ Shared Input ══ */
function AuthInput({
  icon: Icon, label, error, ...props
}: { icon: React.ElementType; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <motion.div variants={itemSlide} className="group/field relative">
      <label className="block text-[9px] font-black text-white/30 uppercase tracking-[0.4em] mb-2.5 ml-1 group-focus-within/field:text-amber-500 transition-colors">
        {label}
      </label>
      <div className="relative group/input">
        <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center text-white/20 group-focus-within/field:text-amber-500 transition-colors border-r border-white/5 z-10">
          <Icon className="w-4 h-4" />
        </div>
        <input
          {...props}
          className={cn(
            "w-full bg-slate-900/40 border border-white/5 py-4 pl-16 pr-4 text-sm font-bold text-white placeholder:text-white/5 focus:outline-none focus:border-amber-500/40 focus:bg-slate-900/60 transition-all rounded-2xl relative z-0",
            error && "border-rose-500/50 focus:border-rose-500"
          )}
          required
        />
        {/* Glow effect on focus */}
        <div className="absolute inset-0 rounded-2xl bg-amber-500/5 opacity-0 group-focus-within/field:opacity-100 blur-xl transition-opacity pointer-events-none" />
      </div>
    </motion.div>
  );
}

export default function AuthSwiper({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [mounted, setMounted] = useState(false);
  const isLogin = mode === 'login';

  const [loginPhone, setLoginPhone] = useState('902374422');
  const [loginPass, setLoginPass] = useState('Azizov.2009');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');

  const [loginMut, { isLoading: loginBusy }] = useLoginMutation();
  const [regMut, { isLoading: regBusy }] = useRegisterMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => { setMounted(true); }, []);

  const switchMode = useCallback((m: AuthMode) => {
    setMode(m);
    window.history.replaceState(null, '', `/${m}`);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await loginMut({ phone: loginPhone, pass: loginPass }).unwrap();
      dispatch(setCredentials({ user: r.user, token: r.access_token }));
      toast.success('Авторизатсия бомуваффақият гузашт');
      router.push('/dashboard');
    } catch { toast.error('Телефон ё рамз хато аст'); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await regMut({ name: regName, phone: regPhone, pass: regPass }).unwrap();
      dispatch(setCredentials({ user: r.user, token: r.access_token }));
      toast.success('Хисоб сохта шуд');
      router.push('/dashboard');
    } catch (err: any) { toast.error(err.data?.message || 'Хатогии техникӣ'); }
  };

  if (!mounted) return null;

  return (
    <div className="h-[100dvh] bg-[#020617] overflow-hidden font-sans selection:bg-amber-500 selection:text-black relative">
      {/* Dynamic Industrial Grid */}
      <div className="absolute inset-0 industrial-grid opacity-[0.03] pointer-events-none z-0" />
      
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-[50vw] h-full bg-amber-500/[0.02] blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[50vw] h-full bg-blue-500/[0.01] blur-[150px] pointer-events-none" />

      {/* ═══════════════ DESKTOP: Mechanical Swiper ═══════════════ */}
      <div className="hidden md:block relative w-full h-full overflow-hidden">
        
        {/* ── IMAGE PANEL — The "Slider" ── */}
        <motion.div
          className="absolute top-0 left-0 w-1/2 h-full z-30 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border-x border-white/5"
          animate={{ x: isLogin ? '0%' : '100%' }}
          transition={mechanicalSpring}
        >
          <div className="absolute inset-0 bg-[#0f172a]">
            {/* Parallax Image Content */}
            <motion.div 
              className="absolute inset-0"
              animate={{ x: isLogin ? '-10%' : '10%' }}
              transition={mechanicalSpring}
            >
            <Image 
                src="/login-bg.png" 
                alt="AvorX Industrial" 
                fill 
                priority 
                loading="eager"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover opacity-30 grayscale brightness-125 scale-110" 
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#020617]/40 to-[#020617]" />
            </motion.div>

            {/* Industrial Overlay Texture */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-overlay">
               <div className="h-full w-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            </div>
          </div>

          {/* Branding Content */}
          <div className="absolute inset-0 flex flex-col justify-between p-16 z-40">
            <motion.div 
              className="w-16 h-16 relative"
              animate={{ rotate: isLogin ? 0 : 90 }}
              transition={mechanicalSpring}
            >
              <Image src="/AvorX-icon.png" alt="Logo" fill sizes="64px" className="object-contain" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.5em] flex items-center gap-3">
                    <span className="w-10 h-0.5 bg-amber-500 rounded-full" />
                    AvorX Core Engine
                  </span>
                  <h1 className="text-8xl font-black text-white tracking-tighter leading-none uppercase">
                    {isLogin ? 'AvorX' : 'Nexus'}
                  </h1>
                </div>
                <p className="text-white/40 text-xs font-black uppercase tracking-[0.3em] max-w-xs leading-relaxed">
                  {isLogin 
                    ? 'Premium Industrial CRM Solution for high-scale operations.' 
                    : 'Initialize your enterprise workflow and scale rapidly.'}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1,2,3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-white/50">
                    {i}
                  </div>
                ))}
              </div>
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Global Network v2.4</span>
            </div>
          </div>

          {/* Mechanical Border Elements */}
          <div className="absolute top-0 bottom-0 right-0 w-px bg-white/10" />
          <div className="absolute top-0 bottom-0 left-0 w-px bg-white/10" />
        </motion.div>

        {/* ── FORM PANEL — The Content ── */}
        <div className="absolute inset-0 flex">
          {/* REGISTER ZONE (Left half in DOM) */}
          <div className="w-1/2 h-full flex items-center justify-center p-12 lg:p-20 relative">
             <AnimatePresence>
               {!isLogin && (
                 <motion.div 
                   variants={staggerContainer}
                   initial="hidden"
                   animate="show"
                   exit="hidden"
                   className="w-full max-w-md space-y-12"
                 >
                    <div className="space-y-4">
                      <motion.h2 variants={itemSlide} className="text-5xl font-black text-white tracking-tight uppercase">Бақайдгирӣ</motion.h2>
                      <motion.p variants={itemSlide} className="text-white/40 text-sm font-medium italic tracking-wide">
                        Барои оғози кор дар система хисоб созед.
                      </motion.p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-8">
                       <div className="space-y-6">
                          <AuthInput icon={User} label="Номи Пурра" type="text" placeholder="Масалан: Алишер" value={regName} onChange={e => setRegName(e.target.value)} />
                          <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="900 000 000" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                          <AuthInput icon={Lock} label="Рамзи махфӣ" type="password" placeholder="••••••••" value={regPass} onChange={e => setRegPass(e.target.value)} />
                       </div>
                       
                       <motion.button 
                         variants={itemSlide}
                         type="submit" 
                         disabled={regBusy} 
                         className="w-full h-18 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-[2rem] transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-amber-500/20 group/btn relative overflow-hidden"
                       >
                         <span className="relative z-10 flex items-center justify-center gap-3 font-black text-xs uppercase tracking-[0.25em]">
                            {regBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Оғози Бақайдгирӣ <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                         </span>
                         <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-10 transition-opacity" />
                       </motion.button>
                    </form>

                    <motion.div variants={itemSlide} className="pt-8 border-t border-white/5 flex items-center justify-between">
                       <button onClick={() => switchMode('login')} className="text-[10px] font-black text-white/40 hover:text-amber-500 uppercase tracking-[0.3em] transition-all flex items-center gap-3 group/link">
                          <Cog className="w-4 h-4 group-hover/link:rotate-90 transition-transform" />
                          Албатта хисоб дорам
                       </button>
                    </motion.div>
                 </motion.div>
               )}
             </AnimatePresence>
          </div>

          {/* LOGIN ZONE (Right half in DOM) */}
          <div className="w-1/2 h-full flex items-center justify-center p-12 lg:p-20 relative">
             <AnimatePresence>
               {isLogin && (
                 <motion.div 
                   variants={staggerContainer}
                   initial="hidden"
                   animate="show"
                   exit="hidden"
                   className="w-full max-w-md space-y-12"
                 >
                    <div className="space-y-4">
                      <motion.h2 variants={itemSlide} className="text-5xl font-black text-white tracking-tight uppercase">Вуруд</motion.h2>
                      <motion.p variants={itemSlide} className="text-white/40 text-sm font-medium italic tracking-wide">
                        Лутфан маълумоти худро барои дастрасӣ ворид кунед.
                      </motion.p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-8">
                       <div className="space-y-6">
                          <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="900 000 000" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                          <AuthInput icon={Lock} label="Рамзи воридотӣ" type="password" placeholder="••••••••" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                       </div>
                       
                       <motion.button 
                         variants={itemSlide}
                         type="submit" 
                         disabled={loginBusy} 
                         className="w-full h-18 bg-white hover:bg-amber-500 text-slate-950 rounded-[2rem] transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-white/5 group/btn relative overflow-hidden"
                       >
                         <span className="relative z-10 flex items-center justify-center gap-3 font-black text-xs uppercase tracking-[0.25em]">
                            {loginBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Авторизатсия <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                         </span>
                         <div className="absolute inset-0 bg-amber-500 opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                       </motion.button>
                    </form>

                    <motion.div variants={itemSlide} className="pt-8 border-t border-white/5 flex items-center justify-between">
                       <button onClick={() => switchMode('register')} className="text-[10px] font-black text-white/40 hover:text-amber-500 uppercase tracking-[0.3em] transition-all flex items-center gap-3 group/link">
                          <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                          Бақайдгирии нав
                       </button>
                    </motion.div>
                 </motion.div>
               )}
             </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ═══════════════ MOBILE: Refined Swipe ═══════════════ */}
      <div className="flex flex-col md:hidden h-full">
        <div className="relative w-full h-[35dvh] overflow-hidden border-b border-white/5">
           <Image src="/login-bg.png" alt="Bg" fill className="object-cover opacity-20 grayscale brightness-125" />
           <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent" />
           <div className="absolute bottom-10 left-10 right-10">
              <motion.div 
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <div className="w-12 h-12 relative mb-6">
                   <Image src="/AvorX-icon.png" alt="Logo" fill sizes="48px" className="object-contain" />
                </div>
                <h1 className="text-5xl font-black text-white tracking-tighter uppercase">{isLogin ? 'AvorX' : 'Join'}</h1>
                <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.4em]">Industrial Command</p>
              </motion.div>
           </div>
        </div>

        <div className="flex-1 bg-[#020617] p-8 overflow-y-auto custom-scrollbar">
           <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.div 
                  key="m-login"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="space-y-10"
                >
                   <div className="space-y-6">
                      <AuthInput icon={Phone} label="Телефон" type="text" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамз" type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                   </div>
                   <motion.button 
                     variants={itemSlide}
                     onClick={handleLogin}
                     className="w-full h-16 bg-white text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em]"
                   >
                     Авторизатсия
                   </motion.button>
                   <motion.button 
                     variants={itemSlide}
                     onClick={() => switchMode('register')}
                     className="w-full text-center text-[9px] font-black text-white/30 uppercase tracking-[0.3em]"
                   >
                     Бақайдгирии нав
                   </motion.button>
                </motion.div>
              ) : (
                <motion.div 
                  key="m-register"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="space-y-8"
                >
                   <div className="space-y-5">
                      <AuthInput icon={User} label="Ном" type="text" value={regName} onChange={e => setRegName(e.target.value)} />
                      <AuthInput icon={Phone} label="Телефон" type="text" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамз" type="password" value={regPass} onChange={e => setRegPass(e.target.value)} />
                   </div>
                   <motion.button 
                     variants={itemSlide}
                     onClick={handleRegister}
                     className="w-full h-16 bg-amber-500 text-slate-950 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em]"
                   >
                     Бақайдгирӣ
                   </motion.button>
                   <motion.button 
                     variants={itemSlide}
                     onClick={() => switchMode('login')}
                     className="w-full text-center text-[9px] font-black text-white/30 uppercase tracking-[0.3em]"
                   >
                     Албатта хисоб дорам
                   </motion.button>
                </motion.div>
              )}
           </AnimatePresence>
        </div>
      </div>

      <style jsx global>{`
        .industrial-grid {
          background-image: 
            linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        @font-face {
          font-family: 'Space Grotesk';
          src: url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        }
      `}</style>
    </div>
  );
}
