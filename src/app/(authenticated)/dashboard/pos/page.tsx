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
import { useGetCustomersQuery, useCreateCustomerMutation } from '@/store/api/customersApi';
import { cn } from '@/lib/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { PromoInput } from '@/components/pos/PromoInput';
import { PromoCode } from '@/store/api/promoApi';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface CartItem {
  id: string;
  name: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  quantity: number;
  stock: number;
}

import { StoreSelector } from '@/components/dashboard/StoreSelector';

export default function POSPage() {
  const [search, setSearch] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'DEBT'>('CASH');
  const [debtDirection, setDebtDirection] = useState<'GIVEN' | 'TAKEN'>('GIVEN');
  const [note, setNote] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [showCart, setShowCart] = useState(false);
  
  // Customer modal state for debt
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerTab, setCustomerTab] = useState<'existing' | 'new'>('existing');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomers, setNewCustomers] = useState<{name: string, phone: string}[]>([]);
  
  const { user } = useSelector((state: RootState) => state.auth);
  const t = useTranslations('pos');
  const { data: products = [], isLoading: isLoadingProducts } = useGetProductsQuery({
    storeId: (selectedStoreId || (user?.role === 'SELLER' ? user.storeId : undefined)) ?? undefined
  });
  const { data: customers = [] } = useGetCustomersQuery();
  const [createTransaction, { isLoading: isSubmitting }] = useCreateTransactionMutation();
  const [createCustomer, { isLoading: isCreatingCustomer }] = useCreateCustomerMutation();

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
        minPrice: Number(product.minPrice), 
        maxPrice: Number(product.maxPrice), 
        quantity: 1,
        stock: product.quantity
      }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newQty = item.quantity + delta;
      if (newQty < 1 || newQty > item.stock) return item;
      return { ...item, quantity: newQty };
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = appliedPromo?.type === 'PERCENT' ? (subtotal * appliedPromo.value) / 100 : 0;
  const total = subtotal - discount;

  const openCustomerModal = () => {
    if (cart.length === 0) {
      toast.warning('Аввал маҳсулотро интихоб кунед! 🛒');
      return;
    }
    setCustomerModalOpen(true);
    setCustomerTab('existing');
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomers([]);
  };

  const addNewCustomerToList = () => {
    if (!newCustomerName.trim()) {
      toast.error('Номро ворид кунед');
      return;
    }
    setNewCustomers([...newCustomers, { name: newCustomerName.trim(), phone: newCustomerPhone.trim() }]);
    setNewCustomerName('');
    setNewCustomerPhone('');
  };

  const removeNewCustomer = (index: number) => {
    setNewCustomers(newCustomers.filter((_, i) => i !== index));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (!user) return;
    
    // POS is only for SALE (CASH/CARD) or DEBT (GIVEN)
    const type = 'SALE';

    if (!note || note.trim().length < 1) {
      toast.warning('Барои фурӯш қайд ҳатмист! 📝');
      return;
    }

    const hasPriceError = cart.some(item => item.price < item.minPrice || item.price > item.maxPrice);
    if (hasPriceError) {
      toast.warning('Нарх аз ҳуд берун аст! ⚠️');
      return;
    }

    if (paymentMethod === 'DEBT' && !customerId) {
      toast.warning('Барои қарз лутфан мизоҷро интихоб кунед! ⚠️');
      return;
    }
    
    try {
      const payload: any = {
        idempotencyKey: crypto.randomUUID(),
        storeId: selectedStoreId || user.storeId!,
        sellerId: user.id,
        customerId: customerId || undefined,
        type,
        paymentMethod,
        note,
        promoCode: appliedPromo?.code,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price
        })),
      };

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
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100dvh-4rem)] lg:h-[calc(100vh-6rem)] relative overflow-hidden safe-area-bottom">
      
      {/* Products Column */}
      <div className="flex-1 flex flex-col space-y-2 lg:space-y-3 overflow-hidden">
        {/* Mobile-First Minimal Header */}
        <header className="flex flex-col sm:flex-row sm:items-center gap-3 pb-2 px-1">
          {(user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
            <StoreSelector 
              selectedStoreId={selectedStoreId} 
              onSelect={setSelectedStoreId} 
            />
          )}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder={t('search')}
              className="w-full bg-card border border-border rounded-xl py-2.5 lg:py-2 pl-10 pr-4 text-base lg:text-sm text-foreground focus:outline-none focus:border-amber-500 transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="text-xs lg:text-sm font-medium text-muted-foreground whitespace-nowrap">
            {filteredProducts.length}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar scrollbar-mobile-hide">
          {isLoadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 lg:gap-3">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-24 lg:h-28 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 lg:gap-3 pb-20 lg:pb-0">
              {filteredProducts.map((product) => (
                <button 
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="group bg-card border border-border p-2 lg:p-2.5 rounded-2xl text-left hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/5 transition-all flex flex-col min-h-[140px] lg:min-h-[160px] active:scale-[0.98] touch-manipulation overflow-hidden"
                >
                  <div className="relative aspect-square w-full rounded-xl bg-muted/30 mb-2 overflow-hidden border border-border/50 group-hover:border-amber-500/20 transition-colors">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/100x100/1e293b/fbbf24?text=📦';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                        <PackageSearch className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-1 right-1">
                      <span className={cn(
                        "text-[8px] lg:text-[9px] font-black px-1.5 py-0.5 rounded-lg backdrop-blur-md border",
                        product.quantity <= 5 
                          ? "bg-red-500/10 text-red-500 border-red-500/20" 
                          : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      )}>
                        {product.quantity}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-wider mb-0.5 truncate opacity-50">{product.barcode || 'NO BARCODE'}</div>
                      <h3 className="font-bold text-[11px] lg:text-[12px] text-foreground leading-tight line-clamp-2 group-hover:text-amber-500 transition-colors">{product.name}</h3>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter leading-none mb-0.5">Price</span>
                        <span className="font-black text-xs lg:text-sm text-foreground tracking-tight">
                          {Number(product.maxPrice).toLocaleString()}
                        </span>
                      </div>
                      <div className="w-6 h-6 rounded-lg bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                        <Plus className="w-3.5 h-3.5 text-amber-500 group-hover:text-white" />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <PackageSearch className="w-8 h-8 lg:w-10 lg:h-10 mb-2 opacity-20" />
              <p className="text-xs lg:text-sm">{t('noProducts')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Cart Backdrop */}
      {showCart && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 animate-in fade-in duration-300" 
          onClick={() => setShowCart(false)} 
        />
      )}

      {/* Cart Column - Mobile: Bottom Sheet, Desktop: Side Panel */}
      <div className={cn(
        "lg:w-[380px] lg:flex-shrink-0 lg:bg-card/50 lg:border lg:border-border lg:rounded-3xl flex flex-col overflow-hidden lg:backdrop-blur-xl",
        "fixed inset-x-0 bottom-0 z-50 lg:relative lg:inset-auto transition-transform duration-300 ease-in-out bg-background",
        "rounded-t-[32px] lg:rounded-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] lg:shadow-none",
        showCart ? "translate-y-0" : "translate-y-full lg:translate-y-0"
      )} style={{ height: showCart ? '85vh' : 'auto' }}>
        {/* Mobile Cart Handle / Header */}
        <div className="p-3 lg:p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="lg:hidden w-12 h-1 bg-muted rounded-full mx-auto absolute top-2 left-1/2 -translate-x-1/2" />
            <ShoppingCart className="w-4 h-4 text-amber-500 mt-2 lg:mt-0" />
            <h3 className="font-bold text-sm mt-2 lg:mt-0">{t('cart')}</h3>
            {cart.length > 0 && <span className="text-xs text-muted-foreground mt-2 lg:mt-0">({cart.length})</span>}
          </div>
          <div className="flex items-center gap-2 mt-2 lg:mt-0">
            <span className="lg:hidden font-bold text-amber-500">{total.toLocaleString()}</span>
            <button onClick={() => setShowCart(false)} className="lg:hidden p-1.5 text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground/50">
              <ShoppingCart className="w-8 h-8 mb-2" />
              <p className="text-xs font-medium">{t('empty')}</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="bg-muted/30 p-3 rounded-lg flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs text-foreground truncate">{item.name}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <input
                      type="number"
                      step="0.1"
                      min={item.minPrice}
                      max={item.maxPrice}
                      value={item.price}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCart(prev => prev.map(ci => ci.id === item.id ? { ...ci, price: val } : ci));
                      }}
                      className={cn(
                        "bg-card rounded px-2 py-0.5 text-xs font-medium text-foreground w-16 text-right border",
                        item.price < item.minPrice || item.price > item.maxPrice ? "border-red-500" : "border-border"
                      )}
                    />
                    <span className="text-[10px] text-muted-foreground">
                      {item.minPrice}-{item.maxPrice}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-card rounded p-0.5">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-amber-500"><Minus className="w-3 h-3" /></button>
                  <span className="text-xs font-medium w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-amber-500"><Plus className="w-3 h-3" /></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-1 text-muted-foreground hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-background/50 border-t border-border space-y-3">
          <input type="hidden" value="GIVEN" />

          <div className="relative">
            <MessageSquare className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <textarea 
              placeholder={t('notePlaceholder')}
              className="w-full bg-card border border-border rounded-lg py-2 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground min-h-[50px] focus:outline-none focus:border-amber-500 resize-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="pt-1 border-t border-border">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">{t('total')}:</span>
              <span className="text-xl font-bold text-foreground">{total.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">TJS</span></span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['CASH', 'CARD', 'DEBT'] as const).map((method) => (
              <button 
                key={method}
                onClick={() => {
                  setPaymentMethod(method);
                  if (method === 'DEBT') {
                    openCustomerModal();
                  }
                }}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 rounded-lg text-[10px] font-bold border transition-all",
                  paymentMethod === method ? "bg-amber-500/10 border-amber-500 text-amber-500" : "bg-card border-border text-muted-foreground hover:border-amber-500/50"
                )}
              >
                {method === 'CASH' && <Banknote className="w-4 h-4" />}
                {method === 'CARD' && <CreditCard className="w-4 h-4" />}
                {method === 'DEBT' && <Users className="w-4 h-4" />}
                {method === 'CASH' ? t('cash') : method === 'CARD' ? t('card') : t('debt')}
              </button>
            ))}
          </div>
          
          {/* Selected customer display */}
          {paymentMethod === 'DEBT' && customerId && (
            <div className="flex items-center justify-between p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-amber-500">
                  {customers.find(c => c.id === customerId)?.name || 'Мизоҷ'}
                </span>
              </div>
              <button 
                onClick={() => openCustomerModal()}
                className="text-xs text-amber-500 hover:text-amber-400 underline"
              >
                Иваз кардан
              </button>
            </div>
          )}

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0 || isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : t('checkout')}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Bar - Sticky with Safe Area */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-background/95 backdrop-blur-sm border-t border-border flex items-center justify-between z-40">
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{t('total')}</span>
          <span className="text-lg font-bold text-amber-500">{total.toLocaleString()} TJS</span>
        </div>
        <button 
          onClick={() => setShowCart(true)}
          className="bg-card text-foreground px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 border border-border active:scale-95 transition-transform"
        >
          <ShoppingCart className="w-4 h-4" />
          {t('cart')} ({cart.length})
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Customer Selection Modal - Mobile: Bottom Sheet */}
      {customerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center lg:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCustomerModalOpen(false)} />
          
          <div className="relative w-full lg:max-w-md bg-card border border-border rounded-t-3xl lg:rounded-[32px] shadow-2xl overflow-hidden max-h-[85vh] lg:max-h-[90vh] flex flex-col animate-slide-up">
            <div className="p-4 border-b border-border flex items-center justify-between bg-card/50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <Users className="w-5 h-5 text-amber-500" />
                </div>
                <h3 className="font-bold text-foreground">{t('selectCustomer')}</h3>
              </div>
              <button 
                onClick={() => setCustomerModalOpen(false)}
                className="p-1.5 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Tabs */}
            <div className="flex border-b border-border">
              <button
                onClick={() => setCustomerTab('existing')}
                className={cn(
                  "flex-1 py-2.5 text-sm font-bold transition-all",
                  customerTab === 'existing' 
                    ? "text-amber-500 border-b-2 border-amber-500 bg-amber-500/5" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t('existingCustomer')}
              </button>
              <button
                onClick={() => setCustomerTab('new')}
                className={cn(
                  "flex-1 py-2.5 text-sm font-bold transition-all",
                  customerTab === 'new' 
                    ? "text-amber-500 border-b-2 border-amber-500 bg-amber-500/5" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t('newCustomer')}
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {customerTab === 'existing' ? (
                <div className="space-y-2">
                  {customers.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="w-10 h-10 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">{t('noProducts')}</p>
                      <button 
                        onClick={() => setCustomerTab('new')}
                        className="mt-3 text-amber-500 hover:text-amber-400 text-sm font-bold"
                      >
                        + {t('newCustomer')}
                      </button>
                    </div>
                  ) : (
                    customers.map((customer) => (
                      <button
                        key={customer.id}
                        onClick={() => {
                          setCustomerId(customer.id);
                          setCustomerModalOpen(false);
                          toast.success(`${customer.name}`);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left",
                          customerId === customer.id
                            ? "bg-amber-500/10 border-amber-500/50"
                            : "bg-muted/30 border-border hover:border-amber-500/30"
                        )}
                      >
                        <div>
                          <div className="font-medium text-sm text-foreground">{customer.name}</div>
                          {customer.phone && (
                            <div className="text-xs text-muted-foreground">{customer.phone}</div>
                          )}
                        </div>
                        <div className={cn(
                          "text-sm font-bold",
                          Number(customer.totalDebt) > 0 ? "text-red-500" : "text-emerald-500"
                        )}>
                          {Number(customer.totalDebt).toLocaleString()}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* New customer form */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">{t('customerName')}</label>
                      <input
                        type="text"
                        value={newCustomerName}
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder={t('customerName')}
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">{t('customerPhone')}</label>
                      <input
                        type="tel"
                        value={newCustomerPhone}
                        onChange={(e) => setNewCustomerPhone(e.target.value)}
                        placeholder="992XXXXXXXXX"
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      onClick={addNewCustomerToList}
                      disabled={!newCustomerName.trim()}
                      className="w-full py-2 bg-muted hover:bg-muted/80 disabled:opacity-50 text-foreground font-medium text-sm rounded-lg transition-colors border border-border"
                    >
                      + {t('addCustomer')}
                    </button>
                  </div>
                  
                  {/* Added customers list */}
                  {newCustomers.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-muted-foreground uppercase">
                        {newCustomers.length}:
                      </div>
                      {newCustomers.map((cust, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                          <div>
                            <div className="font-medium text-sm text-foreground">{cust.name}</div>
                            {cust.phone && <div className="text-xs text-muted-foreground">{cust.phone}</div>}
                          </div>
                          <button
                            onClick={() => removeNewCustomer(idx)}
                            className="p-1 text-red-500 hover:bg-red-500/10 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-border bg-card/50 flex gap-2">
              <button
                onClick={() => setCustomerModalOpen(false)}
                className="flex-1 py-2.5 rounded-lg border border-border text-muted-foreground font-medium text-sm hover:bg-muted transition-colors"
              >
                {t('empty') === 'Empty' ? 'Cancel' : t('empty') === 'Холӣ' ? 'Бекор' : 'Отмена'}
              </button>
              {customerTab === 'new' && newCustomers.length > 0 && (
                <button
                  onClick={async () => {
                    const firstCustomer = newCustomers[0];
                    try {
                      const result = await createCustomer({
                        name: firstCustomer.name,
                        phone: firstCustomer.phone || null,
                        storeId: user?.storeId!,
                      }).unwrap();
                      setCustomerId(result.id);
                      setCustomerModalOpen(false);
                      toast.success(result.name);
                    } catch (err: any) {
                      toast.error(err.data?.message || 'Error');
                    }
                  }}
                  disabled={isCreatingCustomer}
                  className="flex-1 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCreatingCustomer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Users className="w-4 h-4" />}
                  {t('saveCustomer')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
