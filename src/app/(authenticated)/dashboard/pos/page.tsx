'use client';

import { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Banknote,
  PackageSearch,
  ShoppingCart,
  Users,
  Loader2,
  X,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useCreateTransactionMutation } from '@/store/api/transactionsApi';
import { useGetCustomersQuery } from '@/store/api/customersApi';
import { cn } from '@/lib/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { PromoInput } from '@/components/pos/PromoInput';
import { PromoCode } from '@/store/api/promoApi';
import { toast } from 'sonner';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
}

export default function POSPage() {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'DEBT'>('CASH');
  const [debtDirection, setDebtDirection] = useState<'GIVEN' | 'TAKEN'>('GIVEN');
  const [note, setNote] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [isReturn, setIsReturn] = useState(false);
  
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: products = [], isLoading: isLoadingProducts } = useGetProductsQuery();
  const { data: customers = [] } = useGetCustomersQuery();
  const [createTransaction, { isLoading: isSubmitting }] = useCreateTransactionMutation();

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.barcode?.includes(search)
    );
  }, [products, search]);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (!isReturn && existing.quantity >= product.quantity) return prev;
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { 
        id: product.id, 
        name: product.name, 
        price: Number(product.maxPrice), 
        quantity: 1,
        stock: product.quantity
      }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newQty = item.quantity + delta;
      if (newQty < 1 || (!isReturn && newQty > item.stock)) return item;
      return { ...item, quantity: newQty };
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = appliedPromo?.type === 'PERCENT' ? (subtotal * appliedPromo.value) / 100 : 0;
  const total = subtotal - discount;

  const handleCheckout = async () => {
    if (debtDirection === 'GIVEN' && cart.length === 0) return;
    if (!user) return;
    
    const type = isReturn ? 'RETURN' : (debtDirection === 'TAKEN' ? 'DEBT_PAYMENT' : 'SALE');

    if (type === 'RETURN' && (!note || note.trim().length < 3)) {
      toast.warning('Барои бозгашт лутфан эзоҳ нависед! 📝');
      return;
    }

    if (paymentMethod === 'DEBT' && !customerId) {
      toast.warning('Барои қарз лутфан мизоҷро интихоб кунед! ⚠️');
      return;
    }

    if (type === 'DEBT_PAYMENT' && !customerId) {
      toast.warning('Барои гирифтани қарз мизоҷро интихоб кунед! ⚠️');
      return;
    }
    
    try {
      const payload: any = {
        idempotencyKey: crypto.randomUUID(),
        storeId: user.storeId!,
        sellerId: user.id,
        customerId: customerId || undefined,
        type,
        paymentMethod: type === 'DEBT_PAYMENT' ? 'CASH' : paymentMethod,
        note,
        promoCode: appliedPromo?.code,
      };

      if (type === 'DEBT_PAYMENT') {
        const amount = prompt('Маблағи пардохтшавандаро ворид кунед:', total.toString());
        if (!amount || isNaN(Number(amount))) return;
        payload.amount = Number(amount);
      } else {
        payload.items = cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }));
      }

      await createTransaction(payload).unwrap();
      
      setCart([]);
      setCustomerId('');
      setPaymentMethod('CASH');
      setAppliedPromo(null);
      setNote('');
      setShowCart(false);
      toast.success('Амалиёт бомуваффақият анҷом ёфт! ✅');
    } catch (err: any) {
      toast.error(`Хатогӣ: ${err.data?.message || 'Хатогӣ ҳангоми амалиёт'} ❌`);
    }
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 h-[calc(100vh-6rem)] relative overflow-hidden">
      
      {/* Products Column */}
      <div className="lg:col-span-8 flex flex-col space-y-4 overflow-hidden">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Фурӯш</h1>
            <p className="text-muted-foreground text-xs mt-1">Интихоби маҳсулот ва таҳияи чек</p>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative group flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Ҷустуҷӯ..."
                className="w-full bg-card border-none rounded-xl py-2.5 pl-10 pr-4 text-sm text-foreground focus:ring-1 focus:ring-amber-500 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setIsReturn(!isReturn)}
              className={cn(
                "px-4 py-2.5 rounded-xl text-xs font-bold transition-all border",
                isReturn 
                  ? "bg-red-500/10 border-red-500/50 text-red-500" 
                  : "bg-card border-border text-muted-foreground hover:border-border"
              )}
            >
              {isReturn ? 'БОЗГАШТ' : 'ФУРӮШ'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
          {isLoadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-40 bg-card/50 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <button 
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="group bg-card/40 border border-border p-4 rounded-2xl text-left hover:border-amber-500/30 transition-all flex flex-col min-h-[140px]"
                >
                  <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{product.barcode || 'NO SKU'}</div>
                  <h3 className="font-semibold text-foreground text-sm leading-tight line-clamp-2">{product.name}</h3>
                  <div className="mt-auto pt-3 flex justify-between items-end">
                    <span className="text-lg font-bold text-foreground">
                      {Number(product.maxPrice).toLocaleString()}
                    </span>
                    <span className={cn(
                      "text-[9px] font-bold px-2 py-0.5 rounded-md uppercase",
                      product.quantity <= 5 ? "text-red-400 bg-red-400/10" : "text-muted-foreground bg-muted/50"
                    )}>
                      {product.quantity} шт
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-700">
              <PackageSearch className="w-12 h-12 mb-2 opacity-20" />
              <p className="text-sm">Маҳсулот ёфт нашуд</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Column (Desktop & Tablet) */}
      <div className={cn(
        "lg:col-span-4 bg-card/50 border border-border lg:rounded-3xl flex flex-col overflow-hidden backdrop-blur-xl",
        "fixed inset-0 z-50 lg:relative lg:inset-auto transition-transform duration-300 transform",
        showCart ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      )}>
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-base">Сабад</h3>
          </div>
          <button onClick={() => setShowCart(false)} className="lg:hidden p-2 text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-30">
              <ShoppingCart className="w-10 h-10 mb-2" />
              <p className="text-xs uppercase font-bold tracking-widest">Холӣ аст</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="bg-background/40 p-3 rounded-xl flex items-center gap-3 border border-border/30">
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-muted-foreground truncate">{item.name}</h4>
                  <div className="text-[10px] text-amber-500/80 font-bold mt-0.5">
                    {item.price.toLocaleString()} x {item.quantity}
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-card rounded-lg p-0.5">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-amber-500"><Minus className="w-3 h-3" /></button>
                  <span className="text-[10px] font-bold w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-amber-500"><Plus className="w-3 h-3" /></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-1 text-muted-foreground hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))
          )}
        </div>

        <div className="p-5 bg-background/50 border-t border-border space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setDebtDirection('GIVEN')}
              className={cn(
                "py-2 rounded-lg text-[10px] font-bold border transition-all",
                debtDirection === 'GIVEN' ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "bg-card border-border text-muted-foreground"
              )}
            >
              ДОДА ШУД
            </button>
            <button 
              onClick={() => setDebtDirection('TAKEN')}
              className={cn(
                "py-2 rounded-lg text-[10px] font-bold border transition-all",
                debtDirection === 'TAKEN' ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" : "bg-card border-border text-muted-foreground"
              )}
            >
              ГИРИФТА ШУД
            </button>
          </div>

          <div className="space-y-1">
            <select 
              className="w-full bg-card border-none rounded-lg py-2 px-3 text-xs text-muted-foreground focus:ring-1 focus:ring-amber-500"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Мизоҷи номаълум</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({Number(c.totalDebt)} TJS)</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <MessageSquare className="absolute left-3 top-3 w-3.5 h-3.5 text-muted-foreground" />
            <textarea 
              placeholder="Эзоҳ (барои бозгашт ҳатмист)..."
              className="w-full bg-card border-none rounded-lg py-2.5 pl-9 pr-3 text-xs text-muted-foreground placeholder:text-muted-foreground min-h-[60px] focus:ring-1 focus:ring-amber-500 resize-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="space-y-1 pt-1 border-t border-border">
            <div className="flex justify-between text-lg font-bold">
              <span className="text-muted-foreground">Ҷамъ:</span>
              <span className="text-foreground">{total.toLocaleString()} <small className="text-[10px] text-amber-500">TJS</small></span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['CASH', 'CARD', 'DEBT'] as const).map((method) => (
              <button 
                key={method}
                onClick={() => setPaymentMethod(method)}
                disabled={debtDirection === 'TAKEN'}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 rounded-lg text-[9px] font-bold border transition-all",
                  paymentMethod === method ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "bg-card border-border text-muted-foreground",
                  debtDirection === 'TAKEN' && "opacity-20"
                )}
              >
                {method === 'CASH' && <Banknote className="w-3.5 h-3.5" />}
                {method === 'CARD' && <CreditCard className="w-3.5 h-3.5" />}
                {method === 'DEBT' && <Users className="w-3.5 h-3.5" />}
                {method === 'CASH' ? 'НАҚД' : method === 'CARD' ? 'КОРТ' : 'ҚАРЗ'}
              </button>
            ))}
          </div>

          <button 
            onClick={handleCheckout}
            disabled={(!isReturn && debtDirection === 'GIVEN' && cart.length === 0) || isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'АНҶОМИ АМАЛИЁТ'}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border flex items-center justify-between z-40">
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Ҷамъи чек</span>
          <span className="text-xl font-bold text-amber-500">{total.toLocaleString()} TJS</span>
        </div>
        <button 
          onClick={() => setShowCart(true)}
          className="bg-card text-foreground px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 border border-border"
        >
          <ShoppingCart className="w-4 h-4" />
          САБАД ({cart.length})
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
