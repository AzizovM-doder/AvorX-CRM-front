'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, UserPlus, Shield, Lock, Phone, User, ChevronDown, Database } from 'lucide-react';
import { useCreateStaffMutation } from '@/store/api/usersApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toast } from 'sonner';

const userSchema = z.object({
  name: z.string().min(2, 'Ном бояд ҳадди аққал 2 ҳарф бошад'),
  phone: z.string().min(9, 'Рақами телефон нодуруст'),
  password: z.string().min(6, 'Парол бояд ҳадди аққал 6 рамз бошад'),
  role: z.enum(['MANAGER', 'SELLER']),
  storeId: z.string().uuid('Лутфан мағозаро интихоб кунед'),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserModal({ isOpen, onClose }: UserModalProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: stores } = useGetStoresQuery();
  const [createStaff, { isLoading }] = useCreateStaffMutation();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      role: 'SELLER',
      storeId: user?.storeId || undefined,
    }
  });

  const onSubmit = async (data: UserFormValues) => {
    try {
      await createStaff(data).unwrap();
      toast.success('Корманди нав илова шуд');
      reset();
      onClose();
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми иловаи корманд');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex justify-between items-center bg-card/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                  <UserPlus className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">Корманди Нав</h3>
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-0.5">Staff & Access Control</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Номи пурра</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('name')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="Номи корманд"
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Рақами телефон (Логин)</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('phone')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-muted-foreground font-mono"
                      placeholder="992000000000"
                    />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.phone.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Парол</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      type="password"
                      {...register('password')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="••••••••"
                    />
                  </div>
                  {errors.password && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.password.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Вазифа (Рол)</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <select 
                      {...register('role')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="MANAGER">Manager (Мудир)</option>
                      <option value="SELLER">Seller (Фурӯшанда)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Мағоза (Store)</label>
                  <div className="relative">
                    <Database className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <select 
                      {...register('storeId')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold appearance-none cursor-pointer"
                    >
                      <option value="">Мағозаро интихоб кунед...</option>
                      {stores?.map(store => (
                        <option key={store.id} value={store.id}>{store.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                  </div>
                  {errors.storeId && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.storeId.message}</p>}
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-foreground font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-purple-500/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  ИЛОВА КАРДАНИ КОРМАНД
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
