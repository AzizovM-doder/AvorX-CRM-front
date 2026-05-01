'use client';

import React, { useState } from 'react';

import { useGetProductsQuery } from '@/store/api/productsApi';
import { useGetStoresQuery } from '@/store/api/storesApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Package, Plus, Search, AlertTriangle, Loader2, Edit2, Trash2 } from 'lucide-react';
import { ProductModal } from '@/components/inventory/ProductModal';
import { useDeleteProductMutation } from '@/store/api/productsApi';
import { toast } from 'sonner';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import DefectiveModal from '@/components/inventory/DefectiveModal';
import { StoreSelector } from '@/components/dashboard/StoreSelector';

export default function InventoryPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  
  const { data: products = [], isLoading } = useGetProductsQuery(
    selectedStoreId ? { storeId: selectedStoreId } : undefined
  );
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [defectiveProduct, setDefectiveProduct] = useState<{ id: string; name: string; quantity: number } | null>(null);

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
      toast.success('Маҳсулот муваффақона нест карда шуд');
      setDeleteId(null);
    } catch (err) {
      toast.error('Хатогӣ ҳангоми нест кардани маҳсулот');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
              <Package className="text-amber-500 w-8 h-8" />
              Анбори маҳсулот
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Идоракунии миқдор ва нархҳои маҳсулот</p>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            {(user?.role === 'MANAGER' || user?.role === 'SUPERADMIN') && (
              <StoreSelector 
                selectedStoreId={selectedStoreId} 
                onSelect={setSelectedStoreId} 
              />
            )}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95 whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              МАҲСУЛОТИ НАВ
            </button>
          </div>
        </header>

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
          title="Нест кардани маҳсулот"
          message="Оё шумо дар ҳақиқат мехоҳед ин маҳсулотро нест кунед? Ин амалро баргардонида намешавад."
          isLoading={isDeleting}
        />

        <DefectiveModal
          isOpen={!!defectiveProduct}
          onClose={() => setDefectiveProduct(null)}
          product={defectiveProduct}
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-1">Намуди маҳсулот</div>
            <div className="text-3xl font-space font-bold text-foreground">{products.length}</div>
          </div>
          <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-amber-500/50 text-xs font-bold uppercase tracking-widest mb-1">Миқдори умумӣ</div>
            <div className="text-3xl font-space font-bold text-foreground">
              {products.reduce((sum, p) => sum + Number(p.quantity), 0)}
            </div>
          </div>
          <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-red-500/50 text-xs font-bold uppercase tracking-widest mb-1">Камбуд дар анбор</div>
            <div className="text-3xl font-space font-bold text-red-400">
              {products.filter(p => Number(p.quantity) <= (p.minStock || 5)).length}
            </div>
          </div>
        </div>

        <div className="bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Маҳсулот</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Штрих-код</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Миқдор</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Нарх (Max)</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">Амалҳо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-medium">Маҳсулот ёфт нашуд</td>
                </tr>
              ) : products.map((product) => (
                <tr key={product.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-foreground group-hover:text-amber-500 transition-colors">{product.name}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground font-mono">
                    {product.barcode || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-space font-bold ${Number(product.quantity) <= (product.minStock || 5) ? 'text-red-400' : 'text-emerald-400'}`}>
                        {product.quantity}
                      </span>
                      {Number(product.quantity) <= (product.minStock || 5) && <AlertTriangle className="w-4 h-4 text-red-500" />}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-space font-bold text-foreground">
                      {Number(product.maxPrice).toLocaleString()} сомонӣ
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setDefectiveProduct({ id: product.id, name: product.name, quantity: product.quantity })}
                        className="p-2 text-amber-400 hover:bg-amber-400/10 rounded-lg transition-all"
                        title="Корношоям"
                      >
                        <AlertTriangle size={16} />
                      </button>
                      <button 
                        onClick={() => handleEdit(product)}
                        className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                        title="Таҳрир"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        title="Нест кардан"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
