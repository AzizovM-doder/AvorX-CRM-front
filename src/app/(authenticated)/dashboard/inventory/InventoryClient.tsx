'use client';

import React, { useState } from 'react';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { Link } from '@/i18n/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Package, Plus, Search, AlertTriangle, Loader2, Edit2, Trash2 } from 'lucide-react';
import { ProductModal } from '@/components/inventory/ProductModal';
import AddStockModal from '@/components/inventory/AddStockModal';
import { useDeleteProductMutation } from '@/store/api/productsApi';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import DefectiveModal from '@/components/inventory/DefectiveModal';
import { StoreSelector } from '@/components/dashboard/StoreSelector';
import { useTranslations } from 'next-intl';
import { useSemanticSearchMutation } from '@/store/api/analyticsApi';
import { Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function InventoryClient() {
  const { user } = useSelector((state: RootState) => state.auth);
  const t = useTranslations('inventory');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    inStock: 'all' as 'all' | 'true' | 'false'
  });
  
  const { data: products = [], isLoading } = useGetProductsQuery({
    storeId: (selectedStoreId || (user?.role === 'SELLER' ? user.storeId : undefined)) ?? undefined,
    search: filters.search || undefined,
    minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    inStock: filters.inStock === 'all' ? undefined : filters.inStock
  });
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [semanticSearch, { isLoading: isAiSearching }] = useSemanticSearchMutation();
  const [aiResults, setAiResults] = useState<any[] | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [stockUpdateProduct, setStockUpdateProduct] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [defectiveProduct, setDefectiveProduct] = useState<{ id: string; name: string; quantity: number } | null>(null);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      inStock: 'all'
    });
    setAiResults(null);
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProduct(deleteId).unwrap();
      toast.success(t('deleteSuccess'));
      setDeleteId(null);
    } catch (err) {
      toast.error(t('deleteError'));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleAiSearch = async () => {
    if (!filters.search.trim()) return;
    
    const storeId = (selectedStoreId || (user?.role === 'SELLER' ? user.storeId : undefined)) ?? undefined;
    if (!storeId) {
      toast.error('Лутфан аввал мағозаро интихоб кунед.');
      return;
    }

    try {
      const results = await semanticSearch({ storeId, query: filters.search }).unwrap();
      setAiResults(results);
      if (results.length === 0) {
        toast.info('Ҳеҷ чиз бо ин маъно ёфт нашуд.');
      }
    } catch (err) {
      toast.error('Хатогӣ ҳангоми ҷустуҷӯи AI.');
    }
  };

  const displayedProducts = aiResults !== null ? aiResults : products;

  return (
    <>
      <div className="space-y-8 pb-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
              <Package className="text-amber-500 w-8 h-8 md:w-10 md:h-10" />
              {t('title')}
            </h1>
            <p className="text-muted-foreground text-sm md:text-base mt-1">{t('subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            {(user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
              <StoreSelector 
                selectedStoreId={selectedStoreId} 
                onSelect={setSelectedStoreId} 
              />
            )}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95 w-full md:w-auto"
            >
              <Plus className="w-5 h-5" />
              {t('newProduct')}
            </button>
          </div>
        </header>

        {/* Search and Filters */}
        <div className="space-y-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 rounded-[2.5rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-all duration-700" />
            <div className="relative bg-card/40 border border-border p-2 rounded-[2.5rem] backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent border-none focus:ring-0 py-6 pl-16 pr-6 text-lg font-bold text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto px-2 pb-2 md:pb-0">
                <button
                  onClick={handleAiSearch}
                  disabled={isAiSearching || !filters.search.trim()}
                  className={cn(
                    "flex items-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50",
                    aiResults 
                      ? "bg-amber-500/20 text-amber-500 border border-amber-500/30" 
                      : "bg-primary text-primary-foreground hover:shadow-primary/20"
                  )}
                >
                  {isAiSearching ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className={cn("w-5 h-5", !aiResults && "animate-pulse")} />
                  )}
                  {aiResults ? 'AI Active' : 'AI Magic'}
                </button>
                <button
                  onClick={clearFilters}
                  className="px-6 py-4 rounded-2xl font-black text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-widest transition-all border border-transparent hover:border-border whitespace-nowrap"
                >
                  {aiResults ? <X className="w-4 h-4" /> : t('clear')}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card/30 border border-border/50 rounded-2xl p-2 flex items-center gap-4">
              <div className="px-4 py-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border">Нарх</div>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder={t('priceFrom')}
                className="flex-1 bg-transparent border-none focus:ring-0 py-2 text-sm font-bold placeholder:text-muted-foreground/30"
              />
              <div className="w-px h-4 bg-border" />
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder={t('priceTo')}
                className="flex-1 bg-transparent border-none focus:ring-0 py-2 text-sm font-bold placeholder:text-muted-foreground/30"
              />
            </div>

            <div className="bg-card/30 border border-border/50 rounded-2xl p-2 flex items-center gap-4">
              <div className="px-4 py-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border">Ҳолат</div>
              <select
                name="inStock"
                value={filters.inStock}
                onChange={handleFilterChange}
                className="flex-1 bg-transparent border-none focus:ring-0 py-2 text-sm font-bold appearance-none cursor-pointer"
              >
                <option value="all" className="bg-background">{t('allProducts')}</option>
                <option value="true" className="bg-background">{t('inStock')}</option>
                <option value="false" className="bg-background">{t('outOfStock')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl group hover:border-amber-500/30 transition-all">
            <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-1 group-hover:text-amber-500 transition-colors">{t('productTypes')}</div>
            <div className="text-3xl md:text-4xl font-space font-bold text-foreground">{products.length}</div>
          </div>
          <div className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl group hover:border-amber-500/30 transition-all">
            <div className="text-amber-500/50 text-xs font-bold uppercase tracking-widest mb-1 group-hover:text-amber-500 transition-colors">{t('totalQuantity')}</div>
            <div className="text-3xl md:text-4xl font-space font-bold text-foreground">
              {products.reduce((sum, p) => sum + Number(p.quantity), 0)}
            </div>
          </div>
          <div className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl group hover:border-amber-500/30 transition-all">
            <div className="text-red-500/50 text-xs font-bold uppercase tracking-widest mb-1 group-hover:text-red-500 transition-colors">{t('lowStockCount')}</div>
            <div className="text-3xl md:text-4xl font-space font-bold text-red-400">
              {products.filter(p => Number(p.quantity) <= (p.minStock || 5)).length}
            </div>
          </div>
        </div>

        <div className="bg-card/40 border border-border rounded-[2rem] overflow-hidden backdrop-blur-xl shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border bg-card/50">
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('product')}</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-widest hidden sm:table-cell">{t('barcode')}</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('quantity')}</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-widest">{t('priceMax')}</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {(isLoading || isAiSearching) ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                      {t('loading')}
                    </td>
                  </tr>
                ) : displayedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-medium">{t('noProducts')}</td>
                  </tr>
                ) : displayedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="relative w-12 h-12 rounded-xl bg-muted/30 border border-border overflow-hidden shrink-0 group-hover:border-amber-500/30 transition-colors shadow-sm">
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
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                              <Package className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <Link 
                          href={`/dashboard/inventory/${product.id}`}
                          className="font-bold text-foreground group-hover:text-amber-500 transition-colors block"
                        >
                          {product.name}
                          <span className="sm:hidden block text-[10px] text-muted-foreground font-mono mt-0.5">
                            {product.barcode || t('noBarcode')}
                          </span>
                        </Link>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-muted-foreground font-mono hidden sm:table-cell">
                      {product.barcode || '—'}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <span className={`font-space font-bold px-2 py-0.5 rounded-lg ${
                          Number(product.quantity) <= (product.minStock || 5) 
                            ? 'bg-red-500/10 text-red-400' 
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          {product.quantity}
                        </span>
                        {Number(product.quantity) <= (product.minStock || 5) && <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-space font-bold text-foreground">
                        {Number(product.maxPrice).toLocaleString()} <span className="text-[10px] text-muted-foreground ml-1 uppercase">TJS</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-1 sm:gap-2">
                        <Link
                          href={`/dashboard/inventory/${product.id}`}
                          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl transition-all"
                          title={t('details')}
                        >
                          <Search size={18} />
                        </Link>
                        <button 
                          onClick={() => setStockUpdateProduct(product)}
                          className="p-2 text-emerald-400 hover:bg-emerald-400/10 rounded-xl transition-all"
                          title={t('addStock')}
                        >
                          <Plus size={18} />
                        </button>
                        <button 
                          onClick={() => setDefectiveProduct({ id: product.id, name: product.name, quantity: product.quantity })}
                          className="p-2 text-amber-400 hover:bg-amber-400/10 rounded-xl transition-all"
                          title={t('defective')}
                        >
                          <AlertTriangle size={18} />
                        </button>
                        <button 
                          onClick={() => handleEdit(product)}
                          className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-xl transition-all"
                          title={t('edit')}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                          title={t('delete')}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={closeModal}
        editData={editingProduct}
        defaultStoreId={selectedStoreId}
      />

      <ConfirmModal 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={confirmDelete}
        title={t('deleteConfirmTitle')}
        message={t('deleteConfirmMessage')}
        isLoading={isDeleting}
      />

      <DefectiveModal
        isOpen={!!defectiveProduct}
        onClose={() => setDefectiveProduct(null)}
        product={defectiveProduct}
      />

      <AddStockModal
        isOpen={!!stockUpdateProduct}
        onClose={() => setStockUpdateProduct(null)}
        product={stockUpdateProduct}
      />
    </>
  );
}
