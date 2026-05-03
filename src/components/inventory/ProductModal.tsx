'use client';

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, Package, Barcode, DollarSign, Database, Sparkles, FileText, AlertCircle, ChevronDown, ArrowRight, Upload, Trash2 as TrashIcon } from 'lucide-react';
import { useCreateProductMutation, useUpdateProductMutation } from '@/store/api/productsApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { useGenerateDescriptionMutation } from '@/store/api/analyticsApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';
import Link from 'next/link';
import { PremiumSelect } from '@/components/ui/PremiumSelect';

const productSchema = z.object({
  name: z.string().min(2, 'Номи маҳсулот бояд ҳадди аққал 2 ҳарф бошад'),
  barcode: z.string().optional(),
  imageUrl: z.string().url('Лутфан URL-и дурустро ворид кунед').or(z.literal('')).optional(),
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
  
  const { register, handleSubmit, reset, watch, setValue, control, formState: { errors } } = useForm<ProductFormValues>({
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
        imageUrl: editData.imageUrl || '',
        costPrice: Number(editData.costPrice),
        minPrice: Number(editData.minPrice),
        maxPrice: Number(editData.maxPrice),
        quantity: Number(editData.quantity),
        minStock: Number(editData.minStock || 5),
        description: editData.description || '',
        storeId: editData.storeId,
      });
    } else {
      reset({
        name: '',
        barcode: '',
        imageUrl: '',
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
  const imageUrl = watch('imageUrl');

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Андозаи файл бояд камтар аз 2MB бошад');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setValue('imageUrl', reader.result as string);
      toast.success('Акс боргузорӣ шуд');
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setValue('imageUrl', '');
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8">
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
            className="relative w-full max-w-4xl max-h-[90vh] bg-card border border-border rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-border flex justify-between items-center bg-muted/30">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-amber-500/10 rounded-2xl border border-amber-500/20 flex items-center justify-center shadow-inner">
                  <Package className="w-7 h-7 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-foreground uppercase tracking-tighter">
                    {editData ? 'Редактирование' : 'Новый Маҳсулот'}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Industrial System</span>
                    <div className="w-1 h-1 rounded-full bg-foreground/20" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">v2.4.1</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 hover:bg-muted rounded-2xl transition-all text-muted-foreground hover:text-foreground border border-transparent hover:border-border"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form Content - Scrollable Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-10 space-y-12">
                
                {/* SECTION 1: Основные данные */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-1 bg-amber-500 rounded-full" />
                    <h4 className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em]">Маълумоти Асосӣ</h4>
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-8">
                    {/* Image Preview Area */}
                    <div className="w-full md:w-48 space-y-3">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Акс / Image</label>
                      <div className="relative aspect-square rounded-3xl bg-muted/30 border-2 border-dashed border-border flex items-center justify-center overflow-hidden group/img transition-all hover:border-amber-500/30">
                        {imageUrl ? (
                          <>
                            <img 
                              src={imageUrl} 
                              alt="Preview" 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://placehold.co/400x400/1e293b/fbbf24?text=Акс+ёфт+нашуд';
                              }}
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => document.getElementById('image-upload')?.click()}
                                className="p-2 bg-white/20 hover:bg-white/40 rounded-xl transition-all"
                              >
                                <Upload className="w-5 h-5 text-white" />
                              </button>
                              <button
                                type="button"
                                onClick={clearImage}
                                className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-xl transition-all"
                              >
                                <TrashIcon className="w-5 h-5 text-white" />
                              </button>
                            </div>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => document.getElementById('image-upload')?.click()}
                            className="flex flex-col items-center gap-2 text-muted-foreground/30 group-hover/img:text-amber-500/50 transition-colors"
                          >
                            <Upload className="w-10 h-10" />
                            <span className="text-[8px] font-black uppercase tracking-widest">Боргузорӣ</span>
                          </button>
                        )}
                        <input 
                          id="image-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                      </div>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3 md:col-span-2">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Номи маҳсулот / Product Name</label>
                        <div className="relative group">
                          <Package className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30 group-focus-within:text-amber-500 transition-colors" />
                          <input 
                            {...register('name')}
                            className="w-full bg-background/50 border border-border group-hover:border-muted focus:border-amber-500/50 rounded-2xl pl-14 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-amber-500/5 transition-all font-bold placeholder:text-muted-foreground/30"
                            placeholder="Масалан: Coca-Cola 0.5L"
                          />
                        </div>
                        {errors.name && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.name.message}</p>}
                      </div>

                      <div className="space-y-3 md:col-span-2">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">URL-и акс / Image URL (Ихтиёрӣ)</label>
                        <div className="relative group">
                          <Sparkles className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30 group-focus-within:text-amber-500 transition-colors" />
                          <input 
                            {...register('imageUrl')}
                            className="w-full bg-background/50 border border-border focus:border-amber-500/50 rounded-2xl pl-14 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-amber-500/5 transition-all font-bold placeholder:text-muted-foreground/30 text-xs"
                            placeholder="https://example.com/image.jpg"
                          />
                        </div>
                        {errors.imageUrl && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.imageUrl.message}</p>}
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Штрих-код / Barcode</label>
                        <div className="relative group">
                          <Barcode className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30 group-focus-within:text-amber-500 transition-colors" />
                          <input 
                            {...register('barcode')}
                            className="w-full bg-background/50 border border-border focus:border-amber-500/50 rounded-2xl pl-14 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-amber-500/5 transition-all font-bold placeholder:text-muted-foreground/30 font-mono"
                            placeholder="SCAN OR TYPE"
                          />
                        </div>
                      </div>

                      {!editData && (user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
                        <div className="space-y-3">
                          <Controller
                            name="storeId"
                            control={control}
                            render={({ field }) => (
                              <PremiumSelect
                                label="Интихоби мағоза / Store"
                                placeholder="Мағозаро интихоб кунед"
                                value={field.value}
                                onChange={field.onChange}
                                icon={<Database className="w-5 h-5" />}
                                options={stores?.map(store => ({ value: store.id, label: store.name })) || []}
                              />
                            )}
                          />
                          {errors.storeId && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.storeId.message}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Ценообразование */}
                <div className="space-y-8 pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-1 bg-emerald-500 rounded-full" />
                    <h4 className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em]">Нархгузорӣ / Financials</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Нархи харид / Purchase Cost</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/30 font-black group-focus-within:text-emerald-500 transition-colors">TJS</div>
                        <input 
                          type="number"
                          step="0.01"
                          {...register('costPrice')}
                          className="w-full bg-background/50 border border-border focus:border-emerald-500/50 rounded-2xl pl-16 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all font-bold placeholder:text-muted-foreground/30"
                          placeholder="0.00"
                        />
                      </div>
                      {errors.costPrice && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.costPrice.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Нархи фурӯш / Sale Price</label>
                      <div className="relative group">
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-500 font-black">TJS</div>
                        <input 
                          type="number"
                          step="0.01"
                          {...register('maxPrice')}
                          className="w-full bg-background/50 border border-border focus:border-emerald-500/50 rounded-2xl pl-16 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all font-bold placeholder:text-muted-foreground/30"
                          placeholder="0.00"
                        />
                      </div>
                      {errors.maxPrice && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.maxPrice.message}</p>}
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Склад и Инвентарь */}
                <div className="space-y-8 pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-1 bg-blue-500 rounded-full" />
                    <h4 className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em]">Инвентар / Stock Control</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Миқдори ҷорӣ / Current Stock</label>
                      <div className="relative group">
                        <Database className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                          type="number"
                          {...register('quantity')}
                          className="w-full bg-background/50 border border-border focus:border-blue-500/50 rounded-2xl pl-14 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all font-bold placeholder:text-muted-foreground/30"
                          placeholder="0"
                        />
                      </div>
                      {errors.quantity && <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-wider">{errors.quantity.message}</p>}
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">Ҳадди ақал / Low Stock Alert</label>
                      <div className="relative group">
                        <AlertCircle className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500/40 group-focus-within:text-red-500 transition-colors" />
                        <input 
                          type="number"
                          {...register('minStock')}
                          className="w-full bg-background/50 border border-border focus:border-red-500/50 rounded-2xl pl-14 pr-6 py-5 text-foreground focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-bold placeholder:text-muted-foreground/30"
                          placeholder="5"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 4: Описание и AI */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Тавсифи AI / Smart Description</label>
                    <button 
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={isGenerating}
                      className="group/ai flex items-center gap-2 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 px-4 py-2 rounded-xl transition-all disabled:opacity-50"
                    >
                      {isGenerating ? <Loader2 className="w-3 h-3 animate-spin text-amber-500" /> : <Sparkles className="w-3 h-3 text-amber-500 group-hover/ai:scale-125 transition-transform" />}
                      <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Тавлид бо AI</span>
                    </button>
                  </div>
                  <div className="relative group">
                    <FileText className="absolute left-5 top-6 w-5 h-5 text-muted-foreground/30 group-focus-within:text-amber-500 transition-colors" />
                    <textarea 
                      {...register('description')}
                      rows={4}
                      className="w-full bg-background/50 border border-border focus:border-amber-500/50 rounded-[2rem] pl-14 pr-6 py-6 text-foreground focus:outline-none focus:ring-4 focus:ring-amber-500/5 transition-all font-medium placeholder:text-muted-foreground/30 resize-none leading-relaxed text-sm"
                      placeholder="Тавсифи маҳсулотро ворид кунед ё бо AI тавлид кунед..."
                    />
                  </div>
                </div>

                <div className="space-y-2 hidden">
                  <input type="hidden" {...register('minPrice')} value={0} />
                </div>

                {isLimitReached && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-red-500/5 border border-red-500/10 rounded-[2rem] flex items-start gap-4"
                  >
                    <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em]">Лимити Тарифӣ</p>
                      <p className="text-sm text-foreground/60 leading-relaxed font-medium">Шумо ба ҳадди ниҳоии маҳсулот ({productLimit.limit}) расидед. Барои илова кардани маҳсулоти нав тарифро нав кунед.</p>
                      <Link href="/dashboard/subscriptions" className="inline-flex items-center gap-2 mt-2 font-black text-[10px] text-foreground uppercase tracking-widest hover:text-amber-500 transition-colors">
                        Навсозии Тариф <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </form>
            </div>

            {/* Footer Actions */}
            <div className="p-8 border-t border-border bg-muted/30 flex flex-col sm:flex-row gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 px-8 py-5 rounded-2xl font-black text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-[0.2em] transition-all border border-transparent hover:border-border order-2 sm:order-1"
              >
                Бекор кардан
              </button>
              <button 
                onClick={handleSubmit(onSubmit)}
                disabled={isLoading || isLimitReached}
                className="flex-[2] bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_20px_40px_-12px_rgba(245,158,11,0.3)] active:scale-[0.98] disabled:opacity-50 disabled:grayscale order-1 sm:order-2"
              >
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                <span className="uppercase tracking-[0.1em] text-xs">
                  {editData ? 'Захира кардани тағйирот' : 'Илова кардани маҳсулот'}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
