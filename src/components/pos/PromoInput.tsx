'use client';

import React, { useState } from 'react';
import { useValidatePromoMutation, PromoCode } from '../../store/api/promoApi';
import { Tag, CheckCircle2, XCircle } from 'lucide-react';

interface PromoInputProps {
  onApply: (promo: PromoCode | null) => void;
}

export const PromoInput: React.FC<PromoInputProps> = ({ onApply }) => {
  const [code, setCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [validatePromo, { isLoading, error }] = useValidatePromoMutation();

  const handleApply = async () => {
    if (!code) return;
    try {
      const result = await validatePromo(code).unwrap();
      setAppliedPromo(result);
      onApply(result);
    } catch (err) {
      setAppliedPromo(null);
      onApply(null);
    }
  };

  const handleRemove = () => {
    setAppliedPromo(null);
    setCode('');
    onApply(null);
  };

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Tag className="h-5 w-5 text-slate-500" />
          </div>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Промокод"
            disabled={!!appliedPromo || isLoading}
            className="block w-full pl-10 pr-3 py-2 border border-slate-800 rounded-xl bg-slate-900/50 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 disabled:opacity-50 transition-all"
          />
        </div>
        {!appliedPromo ? (
          <button
            onClick={handleApply}
            disabled={!code || isLoading}
            className="px-4 py-2 bg-slate-800 text-slate-100 font-semibold rounded-xl hover:bg-slate-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {isLoading ? '...' : 'Қабул'}
          </button>
        ) : (
          <button
            onClick={handleRemove}
            className="px-4 py-2 bg-red-500/10 text-red-400 font-semibold rounded-xl hover:bg-red-500/20 active:scale-95 transition-all"
          >
            Нест кардан
          </button>
        )}
      </div>

      {appliedPromo && (
        <div className="mt-2 flex items-center gap-2 text-sm text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>Тахфифи {appliedPromo.value}% қабул шуд</span>
        </div>
      )}

      {error && !appliedPromo && (
        <div className="mt-2 flex items-center gap-2 text-sm text-red-400">
          <XCircle className="h-4 w-4" />
          <span>Код нодуруст аст</span>
        </div>
      )}
    </div>
  );
};
