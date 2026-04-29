'use client';

import React, { useState } from 'react';

import SupplierList from '@/components/procurement/SupplierList';
import PurchaseOrderForm from '@/components/procurement/PurchaseOrderForm';
import { AISuggestedOrders } from '@/components/procurement/AISuggestedOrders';
import { useGetPurchaseOrdersQuery, useUpdatePOStatusMutation, useDeletePurchaseOrderMutation } from '@/store/api/procurementApi';
import { useAppSelector } from '@/store/hooks';
import { Package, CheckCircle, Edit2, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { toast } from 'sonner';

export default function ProcurementPage() {
  const storeId = useAppSelector((state) => state.auth.user?.storeId);
  const { data: pos, refetch } = useGetPurchaseOrdersQuery(storeId || '', { skip: !storeId });
  const [updateStatus, { isLoading: isUpdating }] = useUpdatePOStatusMutation();
  const [deletePO, { isLoading: isDeleting }] = useDeletePurchaseOrderMutation();
  
  const [editingPo, setEditingPo] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleReceive = async (id: string) => {
    if (!storeId) return;
    try {
      await updateStatus({ id, storeId, status: 'RECEIVED' }).unwrap();
      toast.success('Фармоиш қабул шуд');
    } catch (err) {
      toast.error('Хатогӣ ҳангоми қабули фармоиш');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId || !storeId) return;
    try {
      await deletePO({ id: deleteId, storeId }).unwrap();
      toast.success('Фармоиш нест карда шуд');
      setDeleteId(null);
    } catch (err) {
      toast.error('Хатогӣ ҳангоми нест кардани фармоиш');
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Таъминот ва Фармоишҳо</h1>
          <p className="text-foreground/60">Идоракунии таъминкунандагон ва хариди молу маҳсулот</p>
        </div>

        <AISuggestedOrders />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <SupplierList />
          </div>
          
          <div className="lg:col-span-2 space-y-6">
            <PurchaseOrderForm 
              onSuccess={() => { refetch(); setEditingPo(null); }} 
              editingPo={editingPo} 
              onCancelEdit={() => setEditingPo(null)} 
            />
            
            <div className="bg-muted/30 backdrop-blur-xl border border-border rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-foreground flex items-center gap-2 mb-6">
                <Package className="w-5 h-5 text-blue-400" />
                Таърихи Фармоишҳо
              </h2>

              <div className="space-y-3">
                {pos?.map(po => (
                  <div key={po.id} className="bg-black/20 border border-border rounded-xl p-4 flex justify-between items-center hover:bg-muted/30 transition-colors">
                    <div>
                      <div className="text-foreground font-medium flex items-center gap-2">
                        PO-{po.id.slice(0,6).toUpperCase()}
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                          po.status === 'RECEIVED' ? 'bg-emerald-500/20 text-emerald-400' :
                          po.status === 'DRAFT' ? 'bg-orange-500/20 text-orange-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {po.status === 'RECEIVED' ? 'ҚАБУЛ ШУД' : po.status === 'DRAFT' ? 'ЛОИҲА' : po.status}
                        </span>
                      </div>
                      <div className="text-foreground/50 text-xs mt-1">
                        {po.supplier?.name} • {po.items.length} маҳсулот
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <div className="font-semibold text-foreground">{Number(po.totalAmount).toFixed(2)} TJS</div>
                      {po.status === 'DRAFT' && (
                        <div className="flex items-center gap-2 mt-1">
                          <button 
                            onClick={() => setEditingPo(po)}
                            className="text-indigo-400 hover:text-indigo-300 transition-colors p-1"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(po.id)}
                            className="text-red-400 hover:text-red-300 transition-colors p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleReceive(po.id)}
                            disabled={isUpdating}
                            className="bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-3 py-1 rounded border border-emerald-500/20 text-xs flex items-center gap-1 transition-colors ml-2"
                          >
                            <CheckCircle className="w-3 h-3" /> Қабул
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {pos?.length === 0 && (
                   <div className="text-foreground/50 text-sm text-center py-8">Фармоишҳо ёфт нашуданд.</div>
                )}
              </div>
            </div>
          </div>
        </div>
        <ConfirmModal 
          isOpen={!!deleteId} 
          onClose={() => setDeleteId(null)} 
          onConfirm={confirmDelete}
          title="Нест кардани фармоиш"
          message="Оё шумо дар ҳақиқат мехоҳед ин фармоишро нест кунед? Ин амалро баргардонида намешавад."
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
