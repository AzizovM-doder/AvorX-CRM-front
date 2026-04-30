'use client';

import React, { useState } from 'react';
import { useCreateDefectiveMutation } from '@/store/api/defectiveApi';
import { AlertTriangle, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface DefectiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: { id: string; name: string; quantity: number } | null;
}

export default function DefectiveModal({ isOpen, onClose, product }: DefectiveModalProps) {
  const t = useTranslations('defective');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [createDefective, { isLoading }] = useCreateDefectiveMutation();

  if (!isOpen || !product) return null;

  const handleSubmit = async () => {
    setError('');

    if (!reason || reason.trim().length < 3) {
      setError(t('reasonRequired'));
      return;
    }

    if (quantity > product.quantity) {
      setError(t('quantityExceeds'));
      return;
    }

    try {
      await createDefective({
        productId: product.id,
        quantity,
        reason: reason.trim(),
      }).unwrap();
      setReason('');
      setQuantity(1);
      onClose();
    } catch (e: any) {
      setError(e?.data?.message || 'Хатогӣ');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-md backdrop-blur-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-space font-bold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            {t('markDefective')}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          <span className="text-foreground font-medium">{product.name}</span> — {t('quantity')}: {product.quantity}
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-widest font-bold">{t('quantity')}</label>
            <input
              type="number"
              min={1}
              max={product.quantity}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.quantity, Number(e.target.value))))}
              className="w-full mt-1 bg-card border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
              {t('reason')} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('reasonRequired')}
              rows={3}
              className="w-full mt-1 bg-card border border-border rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
            />
          </div>

          {error && (
            <p className="text-red-500 text-xs font-medium">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={isLoading || !reason.trim() || reason.trim().length < 3}
            className="w-full bg-amber-500/20 border border-amber-500/30 text-amber-500 rounded-xl py-2.5 text-sm font-bold hover:bg-amber-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? '...' : t('markDefective')}
          </button>
        </div>
      </div>
    </div>
  );
}
