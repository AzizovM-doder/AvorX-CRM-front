'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, Users, Phone, ShieldCheck } from 'lucide-react';
import { useCreateCustomerMutation, useUpdateCustomerMutation } from '@/store/api/customersApi';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const customerSchema = z.object({
  name: z.string().min(2, 'Номи мизоҷ бояд ҳадди аққал 2 ҳарф бошад'),
  phone: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
}

export function CustomerModal({ isOpen, onClose, editData }: CustomerModalProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();
  const [updateCustomer, { isLoading: isUpdating }] = useUpdateCustomerMutation();
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
  });

  React.useEffect(() => {
    if (editData) {
      reset({
        name: editData.name,
        phone: editData.phone || '',
      });
    } else {
      reset({
        name: '',
        phone: '',
      });
    }
  }, [editData, reset, isOpen]);

  const onSubmit = async (data: CustomerFormValues) => {
    if (!user?.storeId) return;
    try {
      if (editData) {
        await updateCustomer({ id: editData.id, ...data }).unwrap();
        toast.success('Маълумоти мизоҷ нав карда шуд');
      } else {
        await createCustomer({ storeId: user.storeId, ...data }).unwrap();
        toast.success('Мизоҷи нав илова карда шуд');
      }
      onClose();
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми захираи маълумот');
    }
  };

  const isLoading = isCreating || isUpdating;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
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
                <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
                  <Users className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">
                    {editData ? 'Таҳрири мизоҷ' : 'Мизоҷи Нав'}
                  </h3>
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-0.5">Customer Relationship Management</p>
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
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Номи пурра</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('name')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="Масалан: Алиев Вали"
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Рақами телефон</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('phone')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground font-mono"
                      placeholder="992 000 00 00"
                    />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.phone.message}</p>}
                </div>

                <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 flex gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                  <p className="text-[10px] leading-relaxed text-muted-foreground font-medium">
                    Маълумоти мизоҷ барои назорати қарзҳо ва таърихи харид дар системаи <strong>AvorX</strong> маҳфуз нигоҳ дошта мешавад.
                  </p>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  {editData ? 'ЗАХИРА КАРДАНИ ТАҒЙИРОТ' : 'ИЛОВА КАРДАНИ МИЗОҶ'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
