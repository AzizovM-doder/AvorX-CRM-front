'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, Package, Barcode, DollarSign, Database, Sparkles, FileText, AlertCircle, ChevronDown } from 'lucide-react';
import { useCreateProductMutation, useUpdateProductMutation } from '@/store/api/productsApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { useGenerateDescriptionMutation } from '@/store/api/analyticsApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';
import Link from 'next/link';

const productSchema = z.object({
  name: z.string().min(2, 'Номи маҳсулот бояд ҳадди аққал 2 ҳарф бошад'),
  barcode: z.string().optional(),
  costPrice: z.coerce.number().min(0, 'Нархи харид бояд мусбат бошад'),
  minPrice: z.coerce.number().min(0, 'Нархи ҳадди аққал бояд мусбат бошад'),
  maxPrice: z.coerce.number().min(0, 'Нархи фурӯш бояд мусбат бошад'),
  quantity: z.coerce.number().min(0, 'Миқдор бояд мусбат бошад'),
  minStock: z.coerce.number().min(0, 'Ҳадди ақал бояд мусбат бошад').optional(),
  description: z.string().optional(),
  storeId: z.string().uuid('Лутфан мағозаро интихоб кунед'),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: any;
  defaultStoreId?: string | null;
}

export function ProductModal({ isOpen, onClose, editData, defaultStoreId }: ProductModalProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: stores } = useGetStoresQuery();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [generateDescription, { isLoading: isGenerating }] = useGenerateDescriptionMutation();
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      quantity: 0,
      storeId: editData?.storeId || defaultStoreId || user?.storeId || '',
    }
  });

  React.useEffect(() => {
    if (editData) {
      reset({
        name: editData.name,
        barcode: editData.barcode || '',
        costPrice: Number(editData.costPrice),
        minPrice: Number(editData.minPrice),
        maxPrice: Number(editData.maxPrice),
        quantity: Number(editData.quantity),
        minStock: Number(editData.minStock || 5),
        description: editData.description || '',
      });
    } else {
      reset({
        name: '',
        barcode: '',
        costPrice: 0,
        minPrice: 0,
        maxPrice: 0,
        quantity: 0,
        minStock: 5,
        description: '',
        storeId: defaultStoreId || user?.storeId || '',
      });
    }
  }, [editData, reset, isOpen, defaultStoreId, user?.storeId]);

  const productName = watch('name');

  const handleGenerateDescription = async () => {
    if (!productName || productName.length < 2) {
      toast.error('Лутфан аввал номи маҳсулотро ворид кунед');
      return;
    }
    try {
      const result = await generateDescription({ name: productName }).unwrap();
      if (result.description) {
        setValue('description', result.description);
        toast.success('Тавсиф тавлид шуд');
      }
    } catch (err) {
      console.error('Failed to generate description', err);
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      if (editData) {
        await updateProduct({ id: editData.id, body: data }).unwrap();
        toast.success('Маҳсулот нав карда шуд');
      } else {
        await createProduct(data).unwrap();
        toast.success('Маҳсулот илова карда шуд');
      }
      onClose();
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми захираи маҳсулот');
    }
  };

  const { checkLimit } = useSubscription();
  const productLimit = checkLimit('products');
  const isLimitReached = !editData && productLimit.isReached;

  const isLoading = isCreating || isUpdating;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
            className="relative w-full max-w-2xl bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex justify-between items-center bg-card/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
                  <Package className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">
                    {editData ? 'Таҳрири маҳсулот' : 'Маҳсулоти Нав'}
                  </h3>
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-0.5">Industrial Inventory Management</p>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Номи маҳсулот</label>
                  <div className="relative">
                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('name')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="Масалан: Coca-Cola 0.5L"
                    />
                  </div>
                  {errors.name && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.name.message}</p>}
                </div>

                {/* Store Selection (Only if adding new and multiple stores possible) */}
                {!editData && (user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Интихоби мағоза</label>
                    <div className="relative">
                      <Database className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <select 
                        {...register('storeId')}
                        className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold appearance-none"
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
                )}

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Штрих-код</label>
                  <div className="relative">
                    <Barcode className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      {...register('barcode')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground font-mono"
                      placeholder="Ихтиёрӣ"
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Тавсифи маҳсулот (AI)</label>
                    <button 
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={isGenerating}
                      className="text-[10px] font-black text-amber-500 hover:text-amber-400 uppercase tracking-widest flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Тавлид бо AI
                    </button>
                  </div>
                  <div className="relative">
                    <FileText className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
                    <textarea 
                      {...register('description')}
                      rows={3}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground resize-none"
                      placeholder="Тавсифи маҳсулотро ворид кунед ё бо AI тавлид кунед..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Миқдор</label>
                  <div className="relative">
                    <Database className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      type="number"
                      {...register('quantity')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="0"
                    />
                  </div>
                  {errors.quantity && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.quantity.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Ҳадди ақал (Alert)</label>
                  <div className="relative">
                    <AlertCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-600/50" />
                    <input 
                      type="number"
                      {...register('minStock')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="Ҳадди огоҳинома"
                    />
                  </div>
                  {errors.minStock && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.minStock.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Нархи харид (Cost)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input 
                      type="number"
                      step="0.01"
                      {...register('costPrice')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.costPrice && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.costPrice.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Нархи фурӯш (Sale)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600" />
                    <input 
                      type="number"
                      step="0.01"
                      {...register('maxPrice')}
                      className="w-full bg-background border border-border rounded-2xl pl-12 pr-4 py-4 text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold placeholder:text-muted-foreground"
                      placeholder="0.00"
                    />
                  </div>
                  {errors.maxPrice && <p className="text-red-500 text-xs font-bold mt-1 ml-1">{errors.maxPrice.message}</p>}
                </div>

                <div className="space-y-2 hidden">
                  <input type="hidden" {...register('minPrice')} value={0} />
                </div>
              </div>

              {isLimitReached && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-rose-400">
                    <p className="font-bold uppercase tracking-widest mb-1">Лимити тарифӣ</p>
                    <p>Шумо ба ҳадди ниҳоии маҳсулот ({productLimit.limit}) расидед. Барои илова кардани маҳсулоти нав тарифро нав кунед.</p>
                    <Link href="/dashboard/subscriptions" className="inline-block mt-2 font-black underline underline-offset-2 hover:text-rose-300">НАВСОЗИИ ТАРИФ</Link>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={isLoading || isLimitReached}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                  {editData ? 'ЗАХИРА КАРДАНИ ТАҒЙИРОТ' : 'ИЛОВА КАРДАНИ МАҲСУЛОТ'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
