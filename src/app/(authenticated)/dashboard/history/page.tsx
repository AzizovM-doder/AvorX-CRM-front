'use client';

import React, { useState, useMemo } from 'react';

import { useGetTransactionsFilteredQuery, useCreateTransactionMutation } from '@/store/api/transactionsApi';
import { useGetStaffQuery } from '@/store/api/usersApi';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  History, CreditCard, Banknote, Users, Loader2, RotateCcw, Search, X, 
  Calendar, Package, ChevronDown, ChevronUp, ArrowLeft, AlertCircle 
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { StoreSelector } from '@/components/dashboard/StoreSelector';

interface ReturnItem {
  productId: string;
  name: string;
  maxPrice: number;
  originalQty: number;
  returnQty: number;
}

export default function HistoryPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const t = useTranslations('history');
  
  // Search filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sellerId, setSellerId] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [expandedTx, setExpandedTx] = useState<string | null>(null);
  
  // Return modal state
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);
  const [returnReason, setReturnReason] = useState('');
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);
  
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const { data: transactions = [], isLoading } = useGetTransactionsFilteredQuery({
    sellerId: sellerId || undefined,
    storeId: selectedStoreId || undefined,
  });
  const { data: staff = [] } = useGetStaffQuery();
  const { data: products = [] } = useGetProductsQuery();
  const [createTransaction] = useCreateTransactionMutation();

  // Filter transactions based on all criteria
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx: any) => {
      const matchesSearch = !searchQuery || 
        tx.items?.some((i: any) => i.product?.name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        tx.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.id?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = !typeFilter || tx.type === typeFilter;
      
      const txDate = new Date(tx.createdAt);
      const matchesDateFrom = !dateFrom || txDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || txDate <= new Date(dateTo + 'T23:59:59');
      
      return matchesSearch && matchesType && matchesDateFrom && matchesDateTo;
    });
  }, [transactions, searchQuery, typeFilter, dateFrom, dateTo]);

  const openReturnModal = (tx: any) => {
    if (tx.type !== 'SALE') {
      toast.error('Танҳо фурӯшҳо метавонанд бозгашт шаванд');
      return;
    }
    
    setSelectedTransaction(tx);
    const items: ReturnItem[] = tx.items?.map((i: any) => ({
      productId: i.productId,
      name: i.product?.name || 'Маҳсулот',
      maxPrice: Number(i.priceAtSale || i.price),
      originalQty: i.quantity,
      returnQty: 0,
    })) || [];
    setReturnItems(items);
    setReturnReason('');
    setReturnModalOpen(true);
  };

  const updateReturnQty = (productId: string, qty: number) => {
    setReturnItems(prev => prev.map(item => {
      if (item.productId !== productId) return item;
      const validQty = Math.max(0, Math.min(qty, item.originalQty));
      return { ...item, returnQty: validQty };
    }));
  };

  const handleSubmitReturn = async () => {
    const itemsToReturn = returnItems.filter(i => i.returnQty > 0);
    if (itemsToReturn.length === 0) {
      toast.error('Лутфан миқдори бозгаштро интихоб кунед');
      return;
    }
    if (!returnReason || returnReason.trim().length < 3) {
      toast.error('Лутфан сабаби бозгаштро нависед (ҳадди аққал 3 ҳарф)');
      return;
    }
    
    setIsSubmittingReturn(true);
    try {
      await createTransaction({
        idempotencyKey: crypto.randomUUID(),
        storeId: user?.storeId || undefined,
        sellerId: user?.id || '',
        customerId: selectedTransaction?.customerId,
        type: 'RETURN',
        paymentMethod: 'CASH', // Return is processed as cash out from register
        originalPaymentMethod: selectedTransaction?.paymentMethod, // Track how original sale was paid
        note: returnReason,
        items: itemsToReturn.map(i => ({
          productId: i.productId,
          quantity: i.returnQty,
          price: i.maxPrice,
        })),
      }).unwrap();
      
      toast.success('Бозгашт бомуваффақият сабт шуд! ✅');
      setReturnModalOpen(false);
      setSelectedTransaction(null);
      setReturnItems([]);
      setReturnReason('');
    } catch (err: any) {
      toast.error(err.data?.message || 'Хатогӣ ҳангоми сабти бозгашт');
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  const totalReturnAmount = returnItems.reduce((sum, i) => sum + (i.returnQty * i.maxPrice), 0);

  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
              <History className="text-amber-500 w-8 h-8" />
              {t('title') || 'Таърихи амалҳо'}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">{t('subtitle') || 'Ҷустуҷӯ ва бозгашти фурӯшҳо'}</p>
          </div>
          {user?.role === 'MANAGER' && (
            <StoreSelector 
              selectedStoreId={selectedStoreId} 
              onSelect={setSelectedStoreId} 
            />
          )}
        </header>

        {/* Search Filters */}
        <div className="bg-card/40 border border-border rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search by product/customer */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Ҷустуҷӯ (мизоҷ, маҳсулот, ID)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            
            {/* Type filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="">Ҳама намудҳо</option>
              <option value="SALE">Фурӯш</option>
              <option value="RETURN">Бозгашт</option>
              <option value="DEBT_PAYMENT">Пардохти қарз</option>
            </select>
            
            {/* Seller filter */}
            <select
              value={sellerId}
              onChange={(e) => setSellerId(e.target.value)}
              className="bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="">Ҳама фурӯшандагон</option>
              {staff.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            
            {/* Date filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="date"
                  placeholder="Аз"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="date"
                  placeholder="То"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
            </div>
          </div>
          
          {/* Active filters display */}
          {(searchQuery || typeFilter || sellerId || dateFrom || dateTo) && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">Филтрҳо:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-500 text-xs rounded-lg">
                  {searchQuery}
                  <button onClick={() => setSearchQuery('')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {typeFilter && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-500 text-xs rounded-lg">
                  {typeFilter}
                  <button onClick={() => setTypeFilter('')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {(dateFrom || dateTo) && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-500 text-xs rounded-lg">
                  {dateFrom || '...'} - {dateTo || '...'}
                  <button onClick={() => { setDateFrom(''); setDateTo(''); }}><X className="w-3 h-3" /></button>
                </span>
              )}
              <button 
                onClick={() => { setSearchQuery(''); setTypeFilter(''); setSellerId(''); setDateFrom(''); setDateTo(''); }}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                Тоза кардан
              </button>
            </div>
          )}
        </div>

        {/* Results count */}
        <div className="text-sm text-muted-foreground">
          Ёфт шуд: <span className="font-bold text-foreground">{filteredTransactions.length}</span> амалиёт
        </div>

        {/* Transactions Table */}
        <div className="bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Сана</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Намуд</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Маҳсулот</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Мизоҷ</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Фурӯшанда</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">Маблағ</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest">Қайд</th>
                <th className="px-4 py-3 text-xs font-bold text-muted-foreground uppercase tracking-widest text-center">Амалҳо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground font-medium">
                    <Package className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    Амалиёт ёфт нашуд
                  </td>
                </tr>
              ) : filteredTransactions.map((tx: any) => (
                <React.Fragment key={tx.id}>
                  <tr className="hover:bg-muted/30 transition-colors group">
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleString('ru-RU', { 
                        day: '2-digit', month: '2-digit', year: '2-digit',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                        tx.type === 'SALE' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                        tx.type === 'RETURN' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                        'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                      )}>
                        {tx.type === 'SALE' ? 'ФУРӮШ' : tx.type === 'RETURN' ? 'БОЗГАШТ' : tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-foreground">
                        {tx.items?.length || 0} адад
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                        {tx.items?.map((i: any) => i.product?.name).filter(Boolean).join(', ') || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {tx.customer?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {tx.seller?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className={cn(
                          "font-space font-bold",
                          tx.type === 'RETURN' ? 'text-red-500' : 'text-foreground'
                        )}>
                          {tx.type === 'RETURN' ? '-' : ''}{Number(tx.totalAmount).toLocaleString()} TJS
                        </div>
                        {/* Debt indicator - orange badge */}
                        {tx.paymentMethod === 'DEBT' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-500/10 text-orange-500 text-[10px] font-bold rounded-full border border-orange-500/20">
                            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></span>
                            ҚАРЗ
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-muted-foreground truncate max-w-[120px]" title={tx.note}>
                        {tx.note || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* Expand button */}
                        <button
                          onClick={() => setExpandedTx(expandedTx === tx.id ? null : tx.id)}
                          className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {expandedTx === tx.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        
                        {/* Return button - only for SALE */}
                        {tx.type === 'SALE' && (
                          <button
                            onClick={() => openReturnModal(tx)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                            title="Бозгашт"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded details */}
                  {expandedTx === tx.id && (
                    <tr className="bg-muted/20">
                      <td colSpan={7} className="px-4 py-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-bold">ID:</span> {tx.id}
                            <span className="mx-2">|</span>
                            <span className="font-bold">Тартиби пардохт:</span> 
                            {tx.paymentMethod === 'CASH' && <><Banknote className="w-3 h-3 inline" /> Нақд</>}
                            {tx.paymentMethod === 'CARD' && <><CreditCard className="w-3 h-3 inline" /> Карта</>}
                            {tx.paymentMethod === 'DEBT' && <><span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-orange-500 text-white text-[10px] font-bold rounded">ҚАРЗ</span></>}
                          </div>
                          
                          {tx.note && (
                            <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                              <span className="font-bold">Эзоҳ:</span> {tx.note}
                            </div>
                          )}
                          
                          {/* Items table */}
                          <div className="border border-border rounded-xl overflow-hidden">
                            <table className="w-full text-xs">
                              <thead className="bg-card/50">
                                <tr>
                                  <th className="px-3 py-2 text-left text-muted-foreground">Маҳсулот</th>
                                  <th className="px-3 py-2 text-center text-muted-foreground">Миқдор</th>
                                  <th className="px-3 py-2 text-right text-muted-foreground">Нарх</th>
                                  <th className="px-3 py-2 text-right text-muted-foreground">Ҷамъ</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border">
                                {tx.items?.map((item: any, idx: number) => (
                                  <tr key={idx} className="hover:bg-muted/30">
                                    <td className="px-3 py-2">{item.product?.name || 'Маҳсулот'}</td>
                                    <td className="px-3 py-2 text-center">{item.quantity}</td>
                                    <td className="px-3 py-2 text-right">{Number(item.priceAtSale || item.price).toLocaleString()} TJS</td>
                                    <td className="px-3 py-2 text-right font-bold">
                                      {(item.quantity * Number(item.priceAtSale || item.price)).toLocaleString()} TJS
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Modal */}
      {returnModalOpen && selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => !isSubmittingReturn && setReturnModalOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-border flex items-center justify-between bg-card/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-500/10 rounded-2xl border border-red-500/20">
                  <RotateCcw className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">Бозгашти фурӯш</h3>
                  <p className="text-muted-foreground text-xs">ID: {selectedTransaction.id}</p>
                </div>
              </div>
              <button 
                onClick={() => !isSubmittingReturn && setReturnModalOpen(false)}
                className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                disabled={isSubmittingReturn}
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Warning */}
              <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-500">
                  Маҳсулоти бозгашткардашуда ба анбор бармегарданд. Нархи аслӣ ҳамчун нархи бозгашт истифода мешавад.
                </p>
              </div>
              
              {/* Items to return */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest">Маҳсулот барои бозгашт</h4>
                <div className="space-y-2">
                  {returnItems.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3 p-3 bg-muted/30 border border-border rounded-xl">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-foreground truncate">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.maxPrice.toLocaleString()} TJS × {item.originalQty} (аслӣ)
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateReturnQty(item.productId, item.returnQty - 1)}
                          disabled={isSubmittingReturn}
                          className="w-8 h-8 flex items-center justify-center bg-card border border-border rounded-lg hover:bg-muted disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-bold text-sm">{item.returnQty}</span>
                        <button
                          onClick={() => updateReturnQty(item.productId, item.returnQty + 1)}
                          disabled={isSubmittingReturn || item.returnQty >= item.originalQty}
                          className="w-8 h-8 flex items-center justify-center bg-card border border-border rounded-lg hover:bg-muted disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Return reason */}
              <div className="space-y-2">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest">Сабаби бозгашт (ҳатмист)</label>
                <textarea
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  disabled={isSubmittingReturn}
                  placeholder="Масалан: Маҳсулоти вайрон, муштарӣ бекор кард, ғалат фурӯш..."
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50 min-h-[80px] resize-none"
                />
              </div>
              
              {/* Total */}
              <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                <span className="text-sm text-muted-foreground">Суммаи бозгашт:</span>
                <span className="text-2xl font-black text-red-500">
                  -{totalReturnAmount.toLocaleString()} TJS
                </span>
              </div>
            </div>
            
            <div className="p-6 border-t border-border bg-card/50 flex gap-3">
              <button
                onClick={() => setReturnModalOpen(false)}
                disabled={isSubmittingReturn}
                className="flex-1 py-3 rounded-xl border border-border text-muted-foreground font-bold text-sm hover:bg-muted transition-colors disabled:opacity-50"
              >
                БЕКОР
              </button>
              <button
                onClick={handleSubmitReturn}
                disabled={isSubmittingReturn || returnItems.every(i => i.returnQty === 0) || !returnReason.trim()}
                className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmittingReturn ? <Loader2 className="w-5 h-5 animate-spin" /> : <RotateCcw className="w-5 h-5" />}
                {isSubmittingReturn ? 'САБТ...' : 'САБТИ БОЗГАШТ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
