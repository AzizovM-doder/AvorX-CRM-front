'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/store/slices/authSlice';
import { useLazyGetProfileQuery } from '@/store/api/authApi';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const token = searchParams.get('token');

  const [triggerProfile, { data: user, error }] = useLazyGetProfileQuery();

  useEffect(() => {
    if (token) {
      // 1. First, set the token in Redux
      dispatch(setCredentials({ token, user: null }));
      
      // 2. Then trigger the profile fetch manually
      // We give Redux a tiny bit of time to update the state
      setTimeout(() => {
        triggerProfile();
      }, 100);
    }
  }, [token, dispatch, triggerProfile]);

  useEffect(() => {
    if (user && token) {
      // 3. Once user data is received, update full credentials
      dispatch(setCredentials({ token, user }));
      toast.success('Авторизатсия бомуваффақият гузашт');
      router.push('/dashboard');
    }
  }, [user, token, dispatch, router]);

  useEffect(() => {
    if (error) {
      console.error('Auth Error:', error);
      toast.error('Хатогӣ ҳангоми авторизатсия');
      router.push('/login');
    }
  }, [error, router]);

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-background space-y-6">
      <div className="relative">
        <Loader2 className="w-12 h-12 animate-spin text-amber-500" />
        <div className="absolute inset-0 blur-xl bg-amber-500/20 animate-pulse" />
      </div>
      <div className="flex flex-col items-center space-y-2">
        <h2 className="text-xl font-black uppercase tracking-[0.3em] text-foreground">
          AvorX Core
        </h2>
        <p className="text-xs font-medium text-muted-foreground/50 uppercase tracking-widest animate-pulse">
          Initializing secure session...
        </p>
      </div>
    </div>
  );
}
