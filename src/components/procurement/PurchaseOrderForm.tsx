'use client';

import React, { useState, useEffect } from 'react';
import { useGetSuppliersQuery, useCreatePurchaseOrderMutation, useUpdatePurchaseOrderMutation } from '@/store/api/procurementApi';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useAppSelector } from '@/store/hooks';
import { Plus, Trash2, ShoppingBag, X } from 'lucide-react';

export default function PurchaseOrderForm({ onSuccess, editingPo, onCancelEdit }: { onSuccess: () => void, editingPo?: any, onCancelEdit?: () => void }) {
  const storeId = useAppSelector((state) => state.auth.user?.storeId);
  const { data: suppliers } = useGetSuppliersQuery(storeId || '', { skip: !storeId });
  const { data: products } = useGetProductsQuery(undefined, { skip: !storeId });
  
  const [createPO, { isLoading: isCreating }] = useCreatePurchaseOrderMutation();
  const [updatePO, { isLoading: isUpdating }] = useUpdatePurchaseOrderMutation();
  const isLoading = isCreating || isUpdating;

  const [supplierId, setSupplierId] = useState('');
  const [items, setItems] = useState<{ productId: string; quantity: number; costPrice: number }[]>([]);

  useEffect(() => {
    if (editingPo) {
      setSupplierId(editingPo.supplierId);
      setItems(editingPo.items.map((i: any) => ({
        productId: i.productId,
        quantity: i.quantity,
        costPrice: i.costPrice
      })));
    } else {
      setSupplierId('');
      setItems([]);
    }
  }, [editingPo]);

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1, costPrice: 0 }]);
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!supplierId || items.length === 0 || items.some(i => !i.productId || i.quantity <= 0)) return;
    
    if (editingPo) {
      await updatePO({
        id: editingPo.id,
        storeId,
        supplierId,
        items
      });
      if (onCancelEdit) onCancelEdit();
    } else {
      await createPO({
        storeId,
        supplierId,
        idempotencyKey: crypto.randomUUID(),
        items
      });
    }
    
    setSupplierId('');
    setItems([]);
    onSuccess();
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0);

  return (
    <div className="bg-muted/30 backdrop-blur-xl border border-border rounded-2xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-emerald-400" />
          {editingPo ? 'Таҳрири Фармоиш' : 'Фармоиши Нав (PO)'}
        </h2>
        {editingPo && onCancelEdit && (
          <button onClick={onCancelEdit} className="text-foreground/50 hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-foreground/50 mb-1">Таъминкунанда</label>
          <select 
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full bg-black/20 border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:border-emerald-500/50 outline-none appearance-none"
          >
            <option value="">Интихоб кунед...</option>
            {suppliers?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-foreground/50 mb-1">Маҳсулот</label>
                <select 
                  value={item.productId}
                  onChange={(e) => handleUpdateItem(idx, 'productId', e.target.value)}
                  className="w-full bg-black/20 border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:border-emerald-500/50 outline-none appearance-none"
                >
                  <option value="">Интихоб кунед...</option>
                  {products?.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="w-20">
                <label className="block text-xs text-foreground/50 mb-1">Миқдор</label>
                <input 
                  type="number" 
                  min="1"
                  value={item.quantity}
                  onChange={(e) => handleUpdateItem(idx, 'quantity', parseInt(e.target.value) || 0)}
                  className="w-full bg-black/20 border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:border-emerald-500/50 outline-none"
                />
              </div>
              <div className="w-24">
                <label className="block text-xs text-foreground/50 mb-1">Нарх</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={item.costPrice}
                  onChange={(e) => handleUpdateItem(idx, 'costPrice', parseFloat(e.target.value) || 0)}
                  className="w-full bg-black/20 border border-border rounded-lg px-3 py-2 text-foreground text-sm focus:border-emerald-500/50 outline-none"
                />
              </div>
              <button 
                onClick={() => handleRemoveItem(idx)}
                className="bg-red-500/10 text-red-400 hover:bg-red-500/20 p-2 rounded-lg transition-colors mb-[2px]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button 
          onClick={handleAddItem}
          className="w-full border border-dashed border-border text-foreground/50 hover:text-foreground/80 hover:border-border py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-1"
        >
          <Plus className="w-4 h-4" /> Иловаи маҳсулот
        </button>

        <div className="pt-4 border-t border-border flex items-center justify-between mt-4">
          <div>
            <div className="text-xs text-foreground/50">Ҷамъ:</div>
            <div className="text-lg font-semibold text-foreground">{totalAmount.toFixed(2)} TJS</div>
          </div>
          <button 
            onClick={handleSubmit}
            disabled={isLoading || !supplierId || items.length === 0}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-foreground px-6 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            {isLoading ? 'Дар ҳоли сабт...' : (editingPo ? 'Навсозӣ' : 'Фармоиш Додан')}
          </button>
        </div>
      </div>
    </div>
  );
}
