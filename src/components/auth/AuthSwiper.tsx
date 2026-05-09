'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useLoginMutation, useRegisterMutation } from '@/store/api/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { Lock, Phone, ArrowRight, Loader2, User, ShieldCheck, Zap, Cog } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';

type AuthMode = 'login' | 'register';

/* ── Mechanical Spring Configuration — fluid yet snappy ── */
const mechanicalSpring = {
  type: 'spring' as const,
  stiffness: 120,
  damping: 24,
  mass: 1.2,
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
  },
  exit: { 
    opacity: 0, 
    x: 20, 
    filter: 'blur(10px)',
    transition: { duration: 0.3, ease: 'easeIn' as const }
  }
};

/* ══ Shared Input ══ */
function AuthInput({
  icon: Icon, label, error, ...props
}: { icon: React.ElementType; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <motion.div variants={itemSlide} className="group/field relative">
      <label className="block text-[9px] font-black text-muted-foreground/50 uppercase tracking-[0.4em] mb-2.5 ml-1 group-focus-within/field:text-amber-500 transition-colors">
        {label}
      </label>
      <div className="relative group/input">
        <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center text-muted-foreground/30 group-focus-within/field:text-amber-500 transition-colors border-r border-border z-10">
          <Icon className="w-4 h-4" />
        </div>
        <input
          {...props}
          className={cn(
            "w-full bg-muted/40 border border-border py-4 pl-16 pr-4 text-sm font-bold text-foreground placeholder:text-muted-foreground/10 focus:outline-none focus:border-amber-500/40 focus:bg-muted/60 transition-all rounded-2xl relative z-0",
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
  const t = useTranslations('auth');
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
    router.replace(`/${m}` as any, { scroll: false });
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await loginMut({ phone: loginPhone, pass: loginPass }).unwrap();
      dispatch(setCredentials({ user: r.user, token: r.access_token }));
      toast.success(t('login.success'));
      router.push('/dashboard');
    } catch { toast.error(t('login.error')); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await regMut({ name: regName, phone: regPhone, pass: regPass }).unwrap();
      dispatch(setCredentials({ user: r.user, token: r.access_token }));
      toast.success(t('register.success'));
      router.push('/dashboard');
    } catch (err: any) { toast.error(err.data?.message || t('register.error')); }
  };

  if (!mounted) return null;

  return (
    <div className="h-[100dvh] bg-background overflow-hidden font-sans selection:bg-amber-500 selection:text-black relative">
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
          <div className="absolute inset-0 bg-card">
            {/* Parallax Video Content */}
            <motion.div 
              className="absolute inset-0"
              animate={{ x: isLogin ? '-5%' : '5%', scale: 1.1 }}
              transition={mechanicalSpring}
            >
              <video
                src="/b_ba_f_ed_bmp_.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale brightness-125"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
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
                    {t('common.coreEngine')}
                  </span>
                  <h1 className="text-8xl font-black text-foreground tracking-tighter leading-none uppercase">
                    AvorX
                  </h1>
                </div>
                <p className="text-muted-foreground/50 text-xs font-black uppercase tracking-[0.3em] max-w-xs leading-relaxed">
                  {isLogin 
                    ? t('common.branding')
                    : t('common.brandingReg')}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1,2,3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                    {i}
                  </div>
                ))}
              </div>
              <span className="text-[10px] font-black text-muted-foreground/20 uppercase tracking-widest">{t('common.network')}</span>
            </div>
          </div>

          {/* Mechanical Border Elements */}
          <div className="absolute top-0 bottom-0 right-0 w-px bg-border/20" />
          <div className="absolute top-0 bottom-0 left-0 w-px bg-border/20" />
        </motion.div>

        {/* ── FORM PANEL — The Content ── */}
        <div className="absolute inset-0 flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {/* REGISTER ZONE (Left half in DOM) */}
            {!isLogin && (
              <div key="register-panel" className="w-1/2 h-full flex items-center justify-center p-12 lg:p-20 relative">
                  <motion.div 
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    className="w-full max-w-md space-y-12"
                  >
                     <div className="space-y-4">
                       <motion.h2 variants={itemSlide} className="text-5xl font-black text-foreground tracking-tight uppercase">{t('register.title')}</motion.h2>
                       <motion.p variants={itemSlide} className="text-muted-foreground/50 text-sm font-medium italic tracking-wide">
                         {t('register.subtitle')}
                       </motion.p>
                     </div>

                     <form onSubmit={handleRegister} className="space-y-8">
                        <div className="space-y-6">
                           <AuthInput icon={User} label={t('register.name')} type="text" placeholder={t('register.namePlaceholder')} value={regName} onChange={e => setRegName(e.target.value)} />
                           <AuthInput icon={Phone} label={t('register.phone')} type="text" placeholder="900 000 000" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                           <AuthInput icon={Lock} label={t('register.password')} type="password" placeholder="••••••••" value={regPass} onChange={e => setRegPass(e.target.value)} />
                        </div>
                        
                        <motion.button 
                          variants={itemSlide}
                          type="submit" 
                          disabled={regBusy} 
                          className="w-full h-14 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-2xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-amber-500/20 group/btn relative overflow-hidden"
                        >
                          <span className="relative z-10 flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.25em]">
                             {regBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{t('register.button')} <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                          </span>
                          <div className="absolute inset-0 bg-white opacity-0 group-hover/btn:opacity-10 transition-opacity" />
                        </motion.button>

                        <motion.button 
                          variants={itemSlide}
                          type="button"
                          onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/auth/google`}
                          className="w-full h-14 bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-2xl transition-all duration-300 flex items-center justify-center gap-4 group/google"
                        >
                           <svg className="w-5 h-5 group-hover/google:scale-110 transition-transform" viewBox="0 0 24 24">
                             <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                             <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                             <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                             <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                           </svg>
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/70">{t('register.googleButton')}</span>
                        </motion.button>
                     </form>

                     <motion.div variants={itemSlide} className="pt-8 border-t border-border flex items-center justify-between">
                        <button onClick={() => switchMode('login')} className="text-[10px] font-black text-muted-foreground/40 hover:text-amber-500 uppercase tracking-[0.3em] transition-all flex items-center gap-3 group/link">
                           <Cog className="w-4 h-4 group-hover/link:rotate-90 transition-transform" />
                           {t('register.hasAccount')}
                        </button>
                     </motion.div>
                  </motion.div>
              </div>
            )}

            {/* LOGIN ZONE (Right half in DOM) */}
            {isLogin && (
              <div key="login-panel" className="w-1/2 h-full ml-auto flex items-center justify-center p-12 lg:p-20 relative">
                  <motion.div 
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    className="w-full max-w-md space-y-12"
                  >
                     <div className="space-y-4">
                       <motion.h2 variants={itemSlide} className="text-5xl font-black text-foreground tracking-tight uppercase">{t('login.title')}</motion.h2>
                       <motion.p variants={itemSlide} className="text-muted-foreground/50 text-sm font-medium italic tracking-wide">
                         {t('login.subtitle')}
                       </motion.p>
                     </div>

                     <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-6">
                           <AuthInput icon={Phone} label={t('login.phone')} type="text" placeholder="900 000 000" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                           <AuthInput icon={Lock} label={t('login.password')} type="password" placeholder="••••••••" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                        </div>
                        
                        <motion.button 
                          variants={itemSlide}
                          type="submit" 
                          disabled={loginBusy} 
                          className="w-full h-14 bg-foreground hover:bg-amber-500 text-background rounded-2xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-foreground/5 group/btn relative overflow-hidden"
                        >
                          <span className="relative z-10 flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.25em]">
                             {loginBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{t('login.button')} <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                          </span>
                          <div className="absolute inset-0 bg-amber-500 opacity-0 group-hover/btn:opacity-20 transition-opacity" />
                        </motion.button>

                        <motion.div variants={itemSlide} className="relative py-4">
                           <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border/50"></div></div>
                           <div className="relative flex justify-center text-[8px] uppercase tracking-[0.4em] font-black text-muted-foreground/30"><span className="bg-background px-4">OR</span></div>
                        </motion.div>

                        <motion.button 
                          variants={itemSlide}
                          type="button"
                          onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/auth/google`}
                          className="w-full h-14 bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-2xl transition-all duration-300 flex items-center justify-center gap-4 group/google"
                        >
                           <svg className="w-5 h-5 group-hover/google:scale-110 transition-transform" viewBox="0 0 24 24">
                             <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                             <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                             <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                             <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                           </svg>
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground/70">{t('login.googleButton')}</span>
                        </motion.button>
                     </form>

                     <motion.div variants={itemSlide} className="pt-8 border-t border-border flex items-center justify-between">
                        <button onClick={() => switchMode('register')} className="text-[10px] font-black text-muted-foreground/40 hover:text-amber-500 uppercase tracking-[0.3em] transition-all flex items-center gap-3 group/link">
                           <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                           {t('login.noAccount')}
                        </button>
                     </motion.div>
                  </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ═══════════════ MOBILE: Refined Swipe ═══════════════ */}
      <div className="flex flex-col md:hidden h-full">
        <div className="relative w-full h-[35dvh] overflow-hidden border-b border-white/5">
           <video
              src="/b_ba_f_ed_bmp_.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale brightness-125"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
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
                <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase">AvorX</h1>
                <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.4em]">Industrial Command</p>
              </motion.div>
           </div>
        </div>

        <div className="flex-1 bg-background p-8 overflow-y-auto custom-scrollbar">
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
                      <AuthInput icon={Phone} label={t('login.phone')} type="text" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                      <AuthInput icon={Lock} label={t('login.password')} type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                   </div>
                   <motion.button 
                     variants={itemSlide}
                     onClick={handleLogin}
                     className="w-full h-12 bg-foreground text-background rounded-xl font-black text-[10px] uppercase tracking-[0.2em]"
                   >
                     {t('login.button')}
                   </motion.button>
                   <motion.button 
                     variants={itemSlide}
                     onClick={() => switchMode('register')}
                     className="w-full text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]"
                   >
                     {t('login.noAccount')}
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
                      <AuthInput icon={User} label={t('register.name')} type="text" value={regName} onChange={e => setRegName(e.target.value)} />
                      <AuthInput icon={Phone} label={t('register.phone')} type="text" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                      <AuthInput icon={Lock} label={t('register.password')} type="password" value={regPass} onChange={e => setRegPass(e.target.value)} />
                   </div>
                   <motion.button 
                     variants={itemSlide}
                     onClick={handleRegister}
                     className="w-full h-12 bg-amber-500 text-slate-950 rounded-xl font-black text-[10px] uppercase tracking-[0.2em]"
                   >
                     {t('register.button')}
                   </motion.button>
                   <motion.button 
                     variants={itemSlide}
                     onClick={() => switchMode('login')}
                     className="w-full text-center text-[9px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]"
                   >
                     {t('register.hasAccount')}
                   </motion.button>
                </motion.div>
              )}
           </AnimatePresence>
        </div>
      </div>

      <style jsx global>{`
        .industrial-grid {
          background-image: 
            linear-gradient(to right, var(--border) 1px, transparent 1px),
            linear-gradient(to bottom, var(--border) 1px, transparent 1px);
          background-size: 40px 40px;
          opacity: 0.05;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 10px; }
        @font-face {
          font-family: 'Space Grotesk';
          src: url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        }
      `}</style>
    </div>
  );
}
