'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { X, Banknote, CreditCard, Loader2, Save } from 'lucide-react';
import { useCreateTransactionMutation } from '@/store/api/transactionsApi';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface PayDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: {
    id: string;
    name: string;
    totalDebt: number;
  } | null;
}

export const PayDebtModal: React.FC<PayDebtModalProps> = ({ isOpen, onClose, customer }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD'>('CASH');
  const [note, setNote] = useState('Пардохти қарз');
  const [createTransaction, { isLoading }] = useCreateTransactionMutation();

  if (!isOpen || !customer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      toast.error('Маблағро ворид кунед');
      return;
    }

    try {
      await createTransaction({
        idempotencyKey: crypto.randomUUID(),
        storeId: user?.storeId!,
        sellerId: user?.id!,
        customerId: customer.id,
        type: 'DEBT_PAYMENT',
        paymentMethod,
        amount: Number(amount),
        note: note.trim(),
      }).unwrap();

      toast.success('Пардохт муваффақона сабт шуд');
      setAmount('');
      onClose();
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми пардохт');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-card border border-border rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-border bg-muted/30 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tighter">Пардохти Қарз</h3>
            <p className="text-muted-foreground text-sm font-medium mt-1">
              Мизоҷ: <span className="text-foreground font-bold">{customer.name}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl flex justify-between items-center">
            <div className="text-[10px] font-black text-amber-500/80 uppercase tracking-widest">Қарзи кунунӣ</div>
            <div className="text-2xl font-black text-amber-500">{Number(customer.totalDebt).toLocaleString()} TJS</div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Маблағи Пардохт</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-amber-500 transition-colors pointer-events-none">
                  <span className="font-bold">TJS</span>
                </div>
                <input
                  autoFocus
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-muted/20 border border-border rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-black text-lg text-foreground"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Усули Пардохт</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH')}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all",
                    paymentMethod === 'CASH'
                      ? "bg-amber-500/10 border-amber-500 text-amber-500"
                      : "bg-muted/20 border-border text-muted-foreground hover:border-amber-500/30"
                  )}
                >
                  <Banknote size={24} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Нақд</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CARD')}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all",
                    paymentMethod === 'CARD'
                      ? "bg-amber-500/10 border-amber-500 text-amber-500"
                      : "bg-muted/20 border-border text-muted-foreground hover:border-amber-500/30"
                  )}
                >
                  <CreditCard size={24} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Карта</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Эзоҳ</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-muted/20 border border-border rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all font-medium text-sm text-foreground min-h-[100px] resize-none"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-8 py-4 rounded-2xl border border-border font-black text-[10px] uppercase tracking-widest hover:bg-muted transition-all"
            >
              Бекор кардан
            </button>
            <button
              type="submit"
              disabled={isLoading || !amount || Number(amount) <= 0}
              className="flex-1 px-8 py-4 rounded-2xl bg-amber-500 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={16} />}
              Пардохтан
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
