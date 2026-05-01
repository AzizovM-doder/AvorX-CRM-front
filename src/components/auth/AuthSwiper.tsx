'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginMutation, useRegisterMutation } from '@/store/api/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { Lock, Phone, ArrowRight, Loader2, User } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

type AuthMode = 'login' | 'register';

/* ── Spring for panel crossover — smooth, physical, premium ── */
const panelSpring = {
  type: 'spring' as const,
  stiffness: 50,
  damping: 18,
  mass: 1.2,
};

/* ── Content crossfade ── */
const contentFade = {
  duration: 0.5,
  ease: [0.32, 0.72, 0, 1] as const,
};

/* ══ Shared Input ══ */
function AuthInput({
  icon: Icon, label, ...props
}: { icon: React.ElementType; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="group/field relative">
      <label className="block text-[8px] md:text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2 md:mb-3 ml-1 group-focus-within/field:text-amber-500 transition-colors">
        {label}
      </label>
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-10 md:w-12 flex items-center justify-center text-white/20 group-focus-within/field:text-amber-500 transition-colors border-r border-white/5">
          <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </div>
        <input
          {...props}
          className="w-full bg-[#1e293b]/30 border border-white/5 py-3.5 md:py-4 pl-14 md:pl-16 pr-4 text-sm md:text-base font-bold text-white placeholder:text-white/5 focus:outline-none focus:border-amber-500/30 focus:bg-[#1e293b]/50 transition-all rounded-xl md:rounded-2xl"
          required
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   AuthSwiper
   
   Two absolutely-positioned panels (each w-1/2), animated via
   translateX so they physically slide THROUGH each other:
   
   Login mode:   [IMAGE @ x:0%  |  FORM @ x:100%]
   Register mode: [FORM @ x:0%  |  IMAGE @ x:100%]
   
   The crossover creates the "swiper" illusion.
   ══════════════════════════════════════════════════════════════ */
export default function AuthSwiper({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [mounted, setMounted] = useState(false);
  const isLogin = mode === 'login';

  // Form state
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
      toast.success('Хуш омадед!');
      router.push('/dashboard');
    } catch { toast.error('Телефон ё рамз нодуруст аст'); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await regMut({ name: regName, phone: regPhone, pass: regPass }).unwrap();
      dispatch(setCredentials({ user: r.user, token: r.access_token }));
      toast.success('Хисоб бомуваффақият сохта шуд!');
      router.push('/dashboard');
    } catch (err: any) { toast.error(err.data?.message || 'Хатогӣ ҳангоми бақайдгирӣ'); }
  };

  if (!mounted) return null;

  return (
    <div className="h-[100dvh] max-h-[100dvh] bg-[#0f172a] overflow-hidden font-sans selection:bg-amber-500 selection:text-black relative">
      {/* Grid texture */}
      <div className="absolute inset-0 industrial-grid opacity-10 pointer-events-none z-0" />

      {/* ═══════════════ DESKTOP: Crossover Swiper ═══════════════ */}
      <div className="hidden md:block relative w-full h-full">

        {/* ── IMAGE PANEL ── absolute, slides via translateX */}
        <motion.div
          className="absolute top-0 left-0 w-1/2 h-full overflow-hidden z-10"
          animate={{ x: isLogin ? '0%' : '100%' }}
          transition={panelSpring}
        >
          <div className="absolute inset-0">
            <Image src="/login-bg.png" alt="AvorX" fill priority className="object-cover opacity-40 grayscale hover:grayscale-0 transition-all duration-[3000ms] scale-105" />
            <motion.div
              className="absolute inset-0"
              animate={{
                background: isLogin
                  ? 'linear-gradient(to right, transparent, rgba(15,23,42,0.3), rgba(15,23,42,1))'
                  : 'linear-gradient(to left, transparent, rgba(15,23,42,0.3), rgba(15,23,42,1))',
              }}
              transition={{ duration: 0.8 }}
            />
          </div>

          {/* Branding — crossfades between modes */}
          <motion.div
            className="absolute bottom-16 left-16 right-16 z-10"
            animate={{ textAlign: isLogin ? 'left' as const : 'right' as const }}
          >
            <motion.div
              className="relative w-16 h-16 mb-10"
              animate={{ marginLeft: isLogin ? '0px' : 'auto' }}
              transition={panelSpring}
            >
              <Image src="/AvorX-icon.png" alt="AvorX Logo" fill className="object-contain" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <h1 className="text-7xl font-black text-white tracking-tighter leading-none mb-6 select-none uppercase">
                  {isLogin ? 'AVORX' : 'JOIN US'}
                </h1>
                <div className={`flex items-center gap-4 ${!isLogin ? 'justify-end' : ''}`}>
                  {isLogin && <div className="h-0.5 w-12 bg-amber-500 rounded-full" />}
                  <p className="text-xs font-black text-white/60 uppercase tracking-[0.4em]">
                    {isLogin ? 'Industrial Core CRM' : 'Become Part of AvorX'}
                  </p>
                  {!isLogin && <div className="h-0.5 w-12 bg-amber-500 rounded-full" />}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Border accent line */}
          <motion.div
            className="absolute top-0 w-px h-full bg-white/5"
            animate={{ right: isLogin ? 0 : 'auto', left: isLogin ? 'auto' : 0 }}
          />
        </motion.div>

        {/* ── FORM PANEL ── slides opposite direction, higher z-index */}
        <motion.div
          className="absolute top-0 left-0 w-1/2 h-full z-20 bg-[#0f172a]/80 backdrop-blur-sm flex items-center justify-center p-12 overflow-y-auto custom-scrollbar"
          animate={{ x: isLogin ? '100%' : '0%' }}
          transition={panelSpring}
        >
          <div className="w-full max-w-sm relative z-10">
            <AnimatePresence mode="wait">
              {isLogin ? (
                /* ── Login Form ── */
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  transition={contentFade}
                >
                  <div className="space-y-4 mb-12">
                    <h2 className="text-4xl font-black text-white tracking-tight uppercase leading-none">Вуруд ба Система</h2>
                    <p className="text-white/40 text-sm font-medium tracking-wide italic">Лутфан маълумоти худро барои дастрасӣ ворид кунед.</p>
                  </div>
                  <form onSubmit={handleLogin} className="space-y-8">
                    <div className="space-y-6">
                      <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="902 374 422" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамзи воридотӣ" type="password" placeholder="••••••••" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                    </div>
                    <button type="submit" disabled={loginBusy} className="w-full group/btn h-16 bg-white hover:bg-amber-500 rounded-3xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-xl cursor-pointer">
                      <span className="flex items-center justify-center gap-3 text-black group-hover/btn:text-white font-black text-xs uppercase tracking-[0.2em] transition-colors duration-500">
                        {loginBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Авторизатсия<ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                      </span>
                    </button>
                  </form>
                  <div className="pt-10 mt-10 border-t border-white/5 flex items-center justify-between">
                    <button onClick={() => switchMode('register')} className="text-[10px] font-black text-white/20 hover:text-white uppercase tracking-[0.3em] transition-all flex items-center gap-2 group/link cursor-pointer">
                      Бақайдгирии нав <ArrowRight className="w-3 h-3 group-hover/link:translate-x-1 transition-transform" />
                    </button>
                    <div className="text-[8px] font-black text-white/5 uppercase tracking-[0.5em]">AVX-V3</div>
                  </div>
                </motion.div>
              ) : (
                /* ── Register Form ── */
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={contentFade}
                >
                  <div className="space-y-4 mb-10">
                    <h2 className="text-4xl font-black text-white tracking-tight uppercase leading-none">Бақайдгирӣ</h2>
                    <p className="text-white/40 text-sm font-medium tracking-wide italic">Хисоби нави худро дар система оғоз кунед.</p>
                  </div>
                  <form onSubmit={handleRegister} className="space-y-8">
                    <div className="space-y-5">
                      <AuthInput icon={User} label="Номи Пурра" type="text" placeholder="Алишер Назаров" value={regName} onChange={e => setRegName(e.target.value)} />
                      <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="902 374 422" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамзи махфӣ" type="password" placeholder="••••••••" value={regPass} onChange={e => setRegPass(e.target.value)} />
                    </div>
                    <button type="submit" disabled={regBusy} className="w-full group/btn h-16 bg-white hover:bg-amber-500 rounded-3xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-xl cursor-pointer">
                      <span className="flex items-center justify-center gap-3 text-black group-hover/btn:text-white font-black text-xs uppercase tracking-[0.2em] transition-colors duration-500">
                        {regBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Оғози Бақайдгирӣ<ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" /></>}
                      </span>
                    </button>
                  </form>
                  <div className="pt-10 mt-10 border-t border-white/5 flex items-center justify-between">
                    <button onClick={() => switchMode('login')} className="text-[10px] font-black text-white/20 hover:text-white uppercase tracking-[0.3em] transition-all flex items-center gap-2 group/link cursor-pointer">
                      Албатта хисоб дорам <ArrowRight className="w-3 h-3 group-hover/link:translate-x-1 transition-transform" />
                    </button>
                    <div className="text-[8px] font-black text-white/5 uppercase tracking-[0.5em]">REG-02</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Watermark */}
          <div className="absolute bottom-8 right-8 opacity-[0.02] select-none pointer-events-none">
            <h3 className="text-[100px] font-black leading-none text-white uppercase">{isLogin ? 'CRM' : 'Join'}</h3>
          </div>
        </motion.div>
      </div>

      {/* ═══════════════ MOBILE: Stacked + Crossfade ═══════════════ */}
      <div className="flex flex-col md:hidden h-full">
        {/* Image — always on top */}
        <div className="relative w-full h-[30dvh] overflow-hidden border-b border-white/5">
          <div className="absolute inset-0">
            <Image src="/login-bg.png" alt="AvorX" fill priority className="object-cover opacity-40 grayscale" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/60 to-transparent" />
          </div>
          <div className="absolute bottom-6 left-6 right-6 z-10">
            <div className="relative w-10 h-10 mb-4">
              <Image src="/AvorX-icon.png" alt="AvorX Logo" fill className="object-contain" />
            </div>
            <AnimatePresence mode="wait">
              <motion.h1
                key={mode}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="text-4xl font-black text-white tracking-tighter leading-none select-none uppercase"
              >
                {isLogin ? 'AVORX' : 'JOIN US'}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>

        {/* Form — crossfade between modes */}
        <div className="w-full h-[70dvh] bg-[#0f172a]/40 overflow-y-auto custom-scrollbar p-6 flex items-center justify-center">
          <div className="w-full max-w-sm">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.div key="m-login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={contentFade}>
                  <div className="space-y-2 mb-8">
                    <h2 className="text-2xl font-black text-white tracking-tight uppercase leading-none">Вуруд ба Система</h2>
                    <p className="text-white/40 text-[10px] font-medium tracking-wide italic">Маълумоти худро ворид кунед.</p>
                  </div>
                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-5">
                      <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="902 374 422" value={loginPhone} onChange={e => setLoginPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамзи воридотӣ" type="password" placeholder="••••••••" value={loginPass} onChange={e => setLoginPass(e.target.value)} />
                    </div>
                    <button type="submit" disabled={loginBusy} className="w-full h-14 bg-white hover:bg-amber-500 rounded-2xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-xl cursor-pointer">
                      <span className="flex items-center justify-center gap-3 text-black font-black text-[10px] uppercase tracking-[0.2em]">
                        {loginBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Авторизатсия<ArrowRight className="w-4 h-4" /></>}
                      </span>
                    </button>
                  </form>
                  <div className="pt-6 mt-6 border-t border-white/5">
                    <button onClick={() => switchMode('register')} className="text-[9px] font-black text-white/20 hover:text-white uppercase tracking-[0.3em] transition-all flex items-center gap-2 cursor-pointer">
                      Бақайдгирии нав <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="m-register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={contentFade}>
                  <div className="space-y-2 mb-8">
                    <h2 className="text-2xl font-black text-white tracking-tight uppercase leading-none">Бақайдгирӣ</h2>
                    <p className="text-white/40 text-[10px] font-medium tracking-wide italic">Хисоби нави худро оғоз кунед.</p>
                  </div>
                  <form onSubmit={handleRegister} className="space-y-6">
                    <div className="space-y-4">
                      <AuthInput icon={User} label="Номи Пурра" type="text" placeholder="Алишер Назаров" value={regName} onChange={e => setRegName(e.target.value)} />
                      <AuthInput icon={Phone} label="Рақами телефон" type="text" placeholder="902 374 422" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                      <AuthInput icon={Lock} label="Рамзи махфӣ" type="password" placeholder="••••••••" value={regPass} onChange={e => setRegPass(e.target.value)} />
                    </div>
                    <button type="submit" disabled={regBusy} className="w-full h-14 bg-white hover:bg-amber-500 rounded-2xl transition-all duration-500 active:scale-[0.98] disabled:opacity-50 shadow-xl cursor-pointer">
                      <span className="flex items-center justify-center gap-3 text-black font-black text-[10px] uppercase tracking-[0.2em]">
                        {regBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Оғози Бақайдгирӣ<ArrowRight className="w-4 h-4" /></>}
                      </span>
                    </button>
                  </form>
                  <div className="pt-6 mt-6 border-t border-white/5">
                    <button onClick={() => switchMode('login')} className="text-[9px] font-black text-white/20 hover:text-white uppercase tracking-[0.3em] transition-all flex items-center gap-2 cursor-pointer">
                      Албатта хисоб дорам <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .industrial-grid {
          background-image: radial-gradient(#334155 1px, transparent 1px);
          background-size: 24px 24px;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
}
