'use client';

import React, { useState, useEffect } from 'react';
import { useUpdateProductMutation } from '@/store/api/productsApi';
import { Plus, X, Loader2, Package, Database, DollarSign } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface AddStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: { 
    id: string; 
    name: string; 
    quantity: number; 
    costPrice: number; 
    maxPrice: number;
    storeId: string;
    barcode?: string;
    imageUrl?: string;
    minPrice: number;
    minStock?: number;
    description?: string;
  } | null;
}

export default function AddStockModal({ isOpen, onClose, product }: AddStockModalProps) {
  const t = useTranslations('inventory');
  const [quantityToAdd, setQuantityToAdd] = useState<number>(1);
  const [newCostPrice, setNewCostPrice] = useState<string>('');
  const [newMaxPrice, setNewMaxPrice] = useState<string>('');
  const [updateProduct, { isLoading }] = useUpdateProductMutation();

  useEffect(() => {
    if (product) {
      setNewCostPrice(product.costPrice.toString());
      setNewMaxPrice(product.maxPrice.toString());
      setQuantityToAdd(1);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updatedData = {
        name: product.name,
        barcode: product.barcode,
        imageUrl: product.imageUrl,
        costPrice: Number(newCostPrice) || product.costPrice,
        minPrice: product.minPrice,
        maxPrice: Number(newMaxPrice) || product.maxPrice,
        quantity: Number(product.quantity) + Number(quantityToAdd),
        minStock: product.minStock,
        description: product.description,
        storeId: product.storeId,
      };

      await updateProduct({
        id: product.id,
        body: updatedData,
      }).unwrap();

      toast.success(t('stockUpdated'));
      onClose();
    } catch (err: any) {
      toast.error(err.data?.message || t('stockUpdateError'));
    }
  };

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
            className="relative w-full max-w-lg bg-card border border-border rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/30">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-foreground uppercase tracking-tighter">
                    {t('addStockTitle')}
                  </h3>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                    {product.name}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-xl transition-all text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">
                    {t('quantityToAdd')}
                  </label>
                  <div className="relative group">
                    <Database className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30 group-focus-within:text-emerald-500 transition-colors" />
                    <input 
                      type="number"
                      min="1"
                      required
                      value={quantityToAdd}
                      onChange={(e) => setQuantityToAdd(Number(e.target.value))}
                      className="w-full bg-background/50 border border-border focus:border-emerald-500/50 rounded-2xl pl-14 pr-6 py-4 text-foreground focus:outline-none transition-all font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">
                      {t('newCostPrice')}
                    </label>
                    <div className="relative group">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-emerald-500 transition-colors" />
                      <input 
                        type="number"
                        step="0.01"
                        value={newCostPrice}
                        onChange={(e) => setNewCostPrice(e.target.value)}
                        className="w-full bg-background/50 border border-border focus:border-emerald-500/50 rounded-2xl pl-10 pr-4 py-4 text-sm text-foreground focus:outline-none transition-all font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">
                      {t('newMaxPrice')}
                    </label>
                    <div className="relative group">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-emerald-500 transition-colors" />
                      <input 
                        type="number"
                        step="0.01"
                        value={newMaxPrice}
                        onChange={(e) => setNewMaxPrice(e.target.value)}
                        className="w-full bg-background/50 border border-border focus:border-emerald-500/50 rounded-2xl pl-10 pr-4 py-4 text-sm text-foreground focus:outline-none transition-all font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/30 rounded-2xl border border-border flex justify-between items-center">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('totalQuantity')}</span>
                <span className="text-lg font-black text-foreground">
                  {Number(product.quantity)} + {quantityToAdd} = {Number(product.quantity) + quantityToAdd}
                </span>
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-4 rounded-2xl font-black text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-[0.2em] transition-all border border-border hover:bg-muted"
                >
                  {t('clear')}
                </button>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                  <span className="uppercase tracking-[0.1em] text-xs">
                    {t('addStock')}
                  </span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
