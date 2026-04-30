'use client';

import React, { useState, useEffect } from 'react';

import { useGetMeQuery, useUpdateProfileMutation } from '@/store/api/usersApi';
import { TelegramLinking } from '@/components/settings/TelegramLinking';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { updateUser } from '@/store/slices/authSlice';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Settings,
  Send,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  BellRing,
  Loader2,
  Copy,
  Smartphone,
  User,
  Lock,
  Phone,
  Save,
  AlertCircle,
  Sparkles,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

const profileSchema = z.object({
  name: z.string().min(2, 'Ном бояд ҳадди аққал 2 ҳарф бошад'),
  phone: z.string().min(9, 'Рақами телефон нодуруст'),
  password: z.string().min(6, 'Парол бояд ҳадди аққал 6 рамз бошад').optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: profile, isLoading: isProfileLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name || user?.name || '',
      phone: profile?.phone || '',
      password: '',
    }
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        phone: profile.phone,
        password: '',
      });
    }
  }, [profile, reset]);

  const onUpdateProfile = async (values: ProfileFormValues) => {
    try {
      const updateData: any = { name: values.name, phone: values.phone };
      if (values.password) updateData.password = values.password;

      const updatedUser = await updateProfile(updateData).unwrap();
      dispatch(updateUser(updatedUser));
      setSuccessMessage('Танзимот муваффақона нав карда шуд');
      setTimeout(() => setSuccessMessage(null), 3000);
      reset({ ...values, password: '' });
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми навсозии профил');
    }
  };

  return (
    <>
      <div className="max-w-5xl mx-auto space-y-8 pb-20">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-space font-bold text-foreground tracking-tight flex items-center gap-4">
              <div className="p-3 bg-card rounded-2xl border border-border shadow-xl">
                <Settings className="w-8 h-8 text-amber-500" />
              </div>
              Танзимот
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">Идоракунии профил, амният ва огоҳиномаҳо</p>
          </div>

          <AnimatePresence>
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl flex items-center gap-2 text-emerald-500 text-sm font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                {successMessage}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile Settings */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-card/40 border border-border/60 rounded-[32px] p-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/5 blur-[100px] rounded-full" />

              <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center border border-amber-500/20">
                    <User className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Профил ва Амният</h3>
                    <p className="text-muted-foreground text-sm">Маълумоти шахсии худро навсозӣ кунед</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-muted-foreground ml-1 flex items-center gap-2">
                        <User className="w-3.5 h-3.5" /> Номи пурра
                      </label>
                      <input
                        {...register('name')}
                        className={cn(
                          "w-full bg-background border border-border rounded-2xl px-5 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-medium placeholder:text-muted-foreground",
                          errors.name && "border-red-500/50 focus:ring-red-500/50"
                        )}
                        placeholder="Номи худро ворид кунед"
                      />
                      {errors.name && <p className="text-red-400 text-xs font-bold mt-1 ml-1">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-muted-foreground ml-1 flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5" /> Рақами телефон (Логин)
                      </label>
                      <input
                        {...register('phone')}
                        className={cn(
                          "w-full bg-background border border-border rounded-2xl px-5 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-medium placeholder:text-muted-foreground",
                          errors.phone && "border-red-500/50 focus:ring-red-500/50"
                        )}
                        placeholder="+992 000 00 00 00"
                      />
                      {errors.phone && <p className="text-red-400 text-xs font-bold mt-1 ml-1">{errors.phone.message}</p>}
                      <p className="text-[10px] text-amber-500/50 mt-1 ml-1 italic">
                        * Иваз кардани рақами телефон логини шуморо иваз мекунад.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-muted-foreground ml-1 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5" /> Пароли нав
                    </label>
                    <input
                      type="password"
                      {...register('password')}
                      className={cn(
                        "w-full bg-background border border-border rounded-2xl px-5 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-medium placeholder:text-muted-foreground",
                        errors.password && "border-red-500/50 focus:ring-red-500/50"
                      )}
                      placeholder="Агар иваз кардан нахоҳед, холӣ гузоред"
                    />
                    {errors.password && <p className="text-red-400 text-xs font-bold mt-1 ml-1">{errors.password.message}</p>}
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="w-full md:w-auto bg-amber-500 hover:bg-amber-600 text-white font-black px-10 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] disabled:opacity-50"
                    >
                      {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                      САБТ КАРДАНИ ТАҒЙИРОТ
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* Telegram Notification Section */}
            <section className="bg-card/40 border border-border/60 rounded-[32px] p-8 backdrop-blur-2xl relative overflow-hidden group">
              <TelegramLinking />
            </section>

            {/* Language Settings */}
            <section className="bg-card/40 border border-border/60 rounded-[32px] p-8 backdrop-blur-2xl relative overflow-hidden">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20">
                  <Globe className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground">Забон / Language</h3>
                  <p className="text-muted-foreground text-sm">Интихоби забони интерфейс</p>
                </div>
              </div>
              <div className="bg-background/50 rounded-2xl border border-border p-4">
                <LanguageSwitcher />
              </div>
            </section>
          </div>

          {/* Right Column: Status and Info */}
          <div className="space-y-8">
            <section className="bg-card/40 border border-border/60 rounded-[32px] p-8 backdrop-blur-2xl">
              <div className="space-y-6">
                <div className="bg-emerald-500/10 w-14 h-14 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                  <ShieldCheck className="w-8 h-8 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Амнияти Аккаунт</h3>
                  <p className="text-muted-foreground text-sm mt-1 leading-relaxed">
                    Аккаунти шумо бо стандарти Industrial CRM ва шифргузории 256-bit ҳифз шудааст.
                  </p>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Тариф</span>
                    <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
                      {mounted ? (user?.subscriptionTier || 'FREE') : 'FREE'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Ҳолат</span>
                    <span className="flex items-center gap-2 text-xs font-black text-emerald-500">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      FAOL
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Дараҷа</span>
                    <span className="text-xs font-black text-amber-500 uppercase tracking-widest">
                      {mounted ? (
                        user?.role === 'SUPERADMIN' ? 'Админи Асосӣ' :
                          user?.role === 'MANAGER' ? 'Менеҷер' : 'Фурӯшанда'
                      ) : '...'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card/40 border border-border/60 rounded-[32px] p-8 backdrop-blur-2xl group cursor-help">
              <div className="flex gap-6 items-start opacity-40 group-hover:opacity-60 transition-opacity grayscale group-hover:grayscale-0">
                <div className="bg-muted p-4 rounded-2xl border border-border">
                  <Smartphone className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-foreground">Дастгоҳҳо</h3>
                  <p className="text-muted-foreground text-sm">Дар оянда: Назорати дастгоҳҳои фаол ва сессияҳо.</p>
                </div>
              </div>
            </section>

            {mounted && user?.role === 'SUPERADMIN' && (
              <motion.section
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-amber-500/10 border border-amber-500/20 rounded-[32px] p-8 relative overflow-hidden group cursor-pointer"
                onClick={() => window.location.href = '/dashboard/ai-chat'}
              >
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
                  <Sparkles size={120} className="text-amber-500" />
                </div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6 text-amber-500" />
                    <h3 className="font-space font-bold text-foreground uppercase">AI Assistant</h3>
                  </div>
                  <p className="text-xs text-amber-500/80 font-medium leading-relaxed">
                    Шумо ҳамчун Админи Асосӣ ба ёвари махсуси AI дастрасӣ доред. Барои таҳлили стратегӣ ва машварат истифода баред.
                  </p>
                  <div className="pt-2 flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase tracking-widest">
                    Гузаштан ба чат <ExternalLink size={10} />
                  </div>
                </div>
              </motion.section>
            )}

            <div className="p-8 bg-amber-500/5 border border-amber-500/10 rounded-[32px]">
              <p className="text-[10px] text-amber-500/40 leading-relaxed font-medium">
                ID-и Шумо: {mounted ? (profile?.id || user?.id) : '...'} <br />
                Ин ID барои муайян кардани шахсияти шумо дар базаи маълумот истифода мешавад ва ҳатто ҳангоми иваз кардани рақами телефон бетағйир мемонад.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
