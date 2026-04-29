'use client';

import React, { useState } from 'react';
import { useGetSuppliersQuery, useCreateSupplierMutation, useUpdateSupplierMutation, useDeleteSupplierMutation } from '@/store/api/procurementApi';
import { Plus, Users, Phone, Edit2, Trash2 } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { toast } from 'sonner';

export default function SupplierList() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const storeId = useAppSelector((state) => state.auth.user?.storeId);
  const { data: suppliers, isLoading } = useGetSuppliersQuery(storeId || '', { skip: !storeId });
  const [createSupplier] = useCreateSupplierMutation();
  const [updateSupplier] = useUpdateSupplierMutation();
  const [deleteSupplier, { isLoading: isDeleting }] = useDeleteSupplierMutation();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newSupplier, setNewSupplier] = useState({ name: '', phone: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!newSupplier.name) return;
    try {
      if (editingId) {
        await updateSupplier({ storeId: storeId!, id: editingId, ...newSupplier }).unwrap();
        toast.success('Таъминкунанда навсозӣ шуд');
        setEditingId(null);
      } else {
        await createSupplier({ storeId: storeId!, ...newSupplier }).unwrap();
        toast.success('Таъминкунандаи нав илова шуд');
      }
      setIsAdding(false);
      setNewSupplier({ name: '', phone: '' });
    } catch {
      toast.error('Хатогӣ ҳангоми сабти маълумот');
    }
  };

  const handleEdit = (supplier: any) => {
    setNewSupplier({ name: supplier.name, phone: supplier.phone || '' });
    setEditingId(supplier.id);
    setIsAdding(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteSupplier({ id: deleteId, storeId: storeId || '' }).unwrap();
      toast.success('Таъминкунанда нест карда шуд');
      setDeleteId(null);
    } catch {
      toast.error('Хатогӣ ҳангоми нест кардан');
    }
  };

  return (
    <div className="bg-muted/30 backdrop-blur-xl border border-border rounded-2xl p-6">
      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Нест кардани таъминкунанда"
        message="Оё шумо дар ҳақиқат мехоҳед ин таъминкунандаро нест кунед? Ин амалро баргардонида намешавад."
        isLoading={isDeleting}
      />

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" />
          Таъминкунандагон
        </h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" /> Илова
        </button>
      </div>

      {isAdding && (
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            placeholder="Ном"
            value={newSupplier.name}
            onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
            className="bg-background/20 border border-border rounded-lg px-3 py-2 text-foreground w-full text-sm outline-none focus:border-indigo-500/50"
          />
          <input
            type="text"
            placeholder="Телефон"
            value={newSupplier.phone}
            onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
            className="bg-background/20 border border-border rounded-lg px-3 py-2 text-foreground w-full text-sm outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={handleAdd}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Сабт
          </button>
        </div>
      )}

      {mounted && isLoading ? (
        <div className="text-foreground/50 text-sm animate-pulse">Дар ҳоли боргирӣ...</div>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
          {suppliers?.map((supplier) => (
            <div
              key={supplier.id}
              className="bg-background/20 border border-border rounded-xl p-4 flex justify-between items-center hover:bg-muted/30 transition-colors group"
            >
              <div>
                <div className="text-foreground font-medium">{supplier.name}</div>
                {supplier.phone && (
                  <div className="text-foreground/50 text-xs flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" /> {supplier.phone}
                  </div>
                )}
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(supplier)} className="text-indigo-400 hover:text-indigo-300">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(supplier.id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <div className="text-xs text-foreground/50">Қарз</div>
                  <div className={`font-semibold ${supplier.totalDebt > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {supplier.totalDebt} TJS
                  </div>
                </div>
              </div>
            </div>
          ))}
          {suppliers?.length === 0 && !isAdding && (
            <div className="text-foreground/50 text-sm text-center py-4">Таъминкунандагон ёфт нашуданд.</div>
          )}
        </div>
      )}
    </div>
  );
}
