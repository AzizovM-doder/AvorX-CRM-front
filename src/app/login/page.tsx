'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLoginMutation } from '@/store/api/authApi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { Lock, Phone, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';

export default function LoginPage() {
  const [phone, setPhone] = useState('999999999'); // Default for demo
  const [pass, setPass] = useState('password123'); // Default for demo
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true); 
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login({ phone, pass }).unwrap();
      dispatch(setCredentials({ user: result.user, token: result.access_token }));
      router.push('/dashboard');
    } catch (err: any) {
      toast.error('Хатогӣ: Телефон ё рамз нодуруст аст');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative w-20 h-20 mb-4 transform -rotate-6">
            <Image 
              src="/AvorX-icon.png" 
              alt="AvorX Logo" 
              fill 
              className="object-contain drop-shadow-2xl shadow-amber-500/20"
            />
          </div>
          <h1 className="text-4xl font-space font-bold text-foreground tracking-tighter leading-none">AVORX</h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-[0.3em] font-black mt-3">Industrial CRM System</p>
        </div>

        {/* Login Form */}
        <div className="bg-card/40 border border-border rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="text-amber-500" />
              Воридшавӣ
            </h2>
            <p className="text-muted-foreground text-sm mt-1">Лутфан маълумоти худро ворид кунед.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest ml-1">Телефон</label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="900 000 000"
                  className="w-full bg-background/50 border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500/50 transition-all"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest ml-1">Рамз</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-background/50 border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/10 focus:border-amber-500/50 transition-all"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-amber-500/20 active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  ВОРИДШАВӢ
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-muted-foreground text-sm mt-6">
            Ҳисоб надоред?{' '}
            <Link href="/register" className="text-amber-500 font-bold hover:underline">Бақайдгирӣ</Link>
          </p>

          {mounted && (
            <>
              <div className="mt-8 pt-6 border-t border-border">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center mb-4">Quick Login (Testing)</p>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => { setPhone('900000001'); setPass('password123'); }}
                    className="text-[10px] bg-muted hover:bg-muted text-muted-foreground py-2 rounded-lg transition-colors border border-border"
                  >
                    SuperAdmin
                  </button>
                  <button 
                    onClick={() => { setPhone('900000002'); setPass('password123'); }}
                    className="text-[10px] bg-muted hover:bg-muted text-muted-foreground py-2 rounded-lg transition-colors border border-border"
                  >
                    Manager
                  </button>
                  <button 
                    onClick={() => { setPhone('900000003'); setPass('password123'); }}
                    className="text-[10px] bg-muted hover:bg-muted text-muted-foreground py-2 rounded-lg transition-colors border border-border"
                  >
                    Seller
                  </button>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-border flex justify-between items-center text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                <span>AVORX v1.0 MVP</span>
                <span className="text-muted-foreground">&bull;</span>
                <span>Industrial OS</span>
              </div>
            </>
          )}
        </div>

        {/* Footer Info */}
        <p className="text-center text-muted-foreground text-[10px] mt-8 uppercase tracking-widest">
          &copy; 2026 AvorX Systems.
        </p>
      </div>
    </div>
  );
}
