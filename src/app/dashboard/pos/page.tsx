'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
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
  ShieldCheck,
  Loader2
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
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  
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
        if (existing.quantity >= product.quantity) return prev;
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

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newQty = item.quantity + delta;
      if (newQty < 1 || newQty > item.stock) return item;
      return { ...item, quantity: newQty };
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = appliedPromo?.type === 'PERCENT' ? (subtotal * appliedPromo.value) / 100 : 0;
  const total = subtotal - discount;

  const handleCheckout = async () => {
    if (cart.length === 0 || !user) return;
    if (paymentMethod === 'DEBT' && !customerId) {
      toast.warning('Барои пардохти қарзӣ лутфан мизоҷро интихоб кунед! ⚠️');
      return;
    }
    
    try {
      await createTransaction({
        idempotencyKey: crypto.randomUUID(),
        storeId: user.storeId!,
        sellerId: user.id,
        customerId: customerId || undefined,
        type: 'SALE',
        paymentMethod: paymentMethod,
        promoCode: appliedPromo?.code,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      }).unwrap();
      
      setCart([]);
      setCustomerId('');
      setPaymentMethod('CASH');
      setAppliedPromo(null);
      toast.success('Фурӯш бомуваффақият анҷом ёфт! ✅');
    } catch (err: any) {
      const message = err.data?.message || 'Хатогӣ ҳангоми фурӯш';
      toast.error(`Хатогӣ: ${message} ❌`);
    }
  };

  return (
    <DashboardLayout>
      <div className="grid grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
        
        {/* Left: Product Selection */}
        <div className="col-span-8 flex flex-col space-y-6 overflow-hidden">
          <header className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-space font-bold text-white tracking-tight">Фурӯш</h1>
              <p className="text-slate-500 text-sm mt-1 font-medium">Интихоби маҳсулот ва таҳияи чек</p>
            </div>
            <div className="relative group w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-amber-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Ҷустуҷӯи маҳсулот..."
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-slate-200 placeholder:text-slate-600 placeholder:font-medium focus:outline-none focus:border-amber-500/50 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </header>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {isLoadingProducts ? (
              <div className="grid grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-48 bg-slate-900/50 rounded-3xl animate-pulse border border-slate-800" />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <button 
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className="group relative bg-slate-900/40 border border-slate-800 p-6 rounded-3xl text-left hover:border-amber-500/50 transition-all hover:shadow-2xl hover:shadow-amber-500/5 flex flex-col min-h-[180px]"
                  >
                    <div className="absolute top-4 right-4 p-2 bg-amber-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      <Plus className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">{product.barcode || 'БЕ ШТРИХ-КОД'}</div>
                    <h3 className="font-bold text-slate-200 mb-2 group-hover:text-amber-400 transition-colors line-clamp-2 text-sm leading-snug">{product.name}</h3>
                    <div className="flex justify-between items-end mt-auto pt-4">
                      <div className="flex flex-col">
                        <span className="text-2xl font-space font-bold text-white leading-none">
                          {Number(product.maxPrice).toLocaleString()}
                          <span className="text-xs text-amber-500 ml-1 font-bold">с.</span>
                        </span>
                      </div>
                      <span className={cn(
                        "text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-tighter",
                        product.quantity <= 5 
                          ? "bg-red-500/20 text-red-400 border border-red-500/20" 
                          : product.quantity <= 10 
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/20" 
                            : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                      )}>
                        {product.quantity} дар анбор
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 space-y-4">
                <PackageSearch className="w-16 h-16 opacity-20" />
                <p className="font-medium">Маҳсулот ёфт нашуд</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart */}
        <div className="col-span-4 bg-slate-900/40 border border-slate-800 rounded-3xl flex flex-col overflow-hidden backdrop-blur-sm">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-500" />
              <h3 className="font-space font-bold text-lg">Сабад</h3>
            </div>
            <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded-md font-bold">
              {cart.length} МАҲСУЛОТ
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 py-12">
                <div className="w-20 h-20 bg-slate-950 rounded-[32px] flex items-center justify-center border border-slate-800 mb-4 shadow-inner">
                  <ShoppingCart className="w-10 h-10 text-slate-800" />
                </div>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Сабад холӣ аст</p>
                <p className="text-[10px] text-slate-700 mt-1 uppercase font-medium">Маҳсулотро илова кунед</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="bg-slate-950/50 border border-slate-800/50 p-3 rounded-2xl flex items-center gap-3 group">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-slate-200 truncate">{item.name}</h4>
                    <div className="text-xs text-amber-500/70 font-space font-medium">
                      {item.price.toLocaleString()} x {item.quantity}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-900 rounded-lg p-1 border border-slate-800">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="p-1 hover:text-amber-500 transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 hover:text-amber-500 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-slate-900/80 border-t border-slate-800 space-y-4">
            {/* Customer Selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Мизоҷ</label>
              <select 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-amber-500/50"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">Мизоҷи номаълум</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({Number(c.totalDebt)} c. қарз)</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Маблағи умумӣ:</span>
                <span className="font-space">{subtotal.toLocaleString()} c.</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-500">
                  <span>Тахфиф ({appliedPromo?.value}%):</span>
                  <span className="font-space">-{discount.toLocaleString()} c.</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-space font-bold text-slate-100">
                <span>Ба пардохт:</span>
                <span className="text-amber-500">{total.toLocaleString()} c.</span>
              </div>
            </div>

            <PromoInput onApply={setAppliedPromo} />

            <div className="grid grid-cols-3 gap-2">
              {(['CASH', 'CARD', 'DEBT'] as const).map((method) => (
                <button 
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 py-3 rounded-xl text-[10px] font-bold transition-all border",
                    paymentMethod === method 
                      ? "bg-amber-500/10 border-amber-500/50 text-amber-500 shadow-lg shadow-amber-500/5" 
                      : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                  )}
                >
                  {method === 'CASH' && <Banknote className="w-4 h-4" />}
                  {method === 'CARD' && <CreditCard className="w-4 h-4" />}
                  {method === 'DEBT' && <Users className="w-4 h-4" />}
                  {method === 'CASH' ? 'НАҚД' : method === 'CARD' ? 'КОРТ' : 'ҚАРЗ'}
                </button>
              ))}
            </div>

            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || isSubmitting}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-black py-5 rounded-3xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] uppercase tracking-widest text-sm"
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  АНҶОМИ ФУРЎШ
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
