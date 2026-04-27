'use client';

import React, { useState } from 'react';
import { useGetSuppliersQuery, useCreateSupplierMutation, useUpdateSupplierMutation, useDeleteSupplierMutation } from '../../store/api/procurementApi';
import { Plus, Users, Phone, Edit2, Trash2 } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';

export default function SupplierList() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const storeId = useAppSelector((state) => state.auth.user?.storeId);
  const { data: suppliers, isLoading } = useGetSuppliersQuery(storeId || '', { skip: !storeId });
  const [createSupplier] = useCreateSupplierMutation();
  const [updateSupplier] = useUpdateSupplierMutation();
  const [deleteSupplier] = useDeleteSupplierMutation();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newSupplier, setNewSupplier] = useState({ name: '', phone: '' });

  const handleAdd = async () => {
    if (!newSupplier.name) return;
    if (editingId) {
      await updateSupplier({ storeId, id: editingId, ...newSupplier });
      setEditingId(null);
    } else {
      await createSupplier({ storeId, ...newSupplier });
    }
    setIsAdding(false);
    setNewSupplier({ name: '', phone: '' });
  };

  const handleEdit = (supplier: any) => {
    setNewSupplier({ name: supplier.name, phone: supplier.phone || '' });
    setEditingId(supplier.id);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Дар ҳақиқат мехоҳед нест кунед?')) {
      await deleteSupplier({ id, storeId: storeId || '' });
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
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
            className="bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white w-full text-sm outline-none focus:border-indigo-500/50"
          />
          <input 
            type="text" 
            placeholder="Телефон" 
            value={newSupplier.phone}
            onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
            className="bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white w-full text-sm outline-none focus:border-indigo-500/50"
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
        <div className="text-white/50 text-sm animate-pulse">Дар ҳоли боргирӣ...</div>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
          {suppliers?.map(supplier => (
            <div key={supplier.id} className="bg-black/20 border border-white/5 rounded-xl p-4 flex justify-between items-center hover:bg-white/5 transition-colors group">
              <div>
                <div className="text-white font-medium">{supplier.name}</div>
                {supplier.phone && (
                  <div className="text-white/50 text-xs flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" /> {supplier.phone}
                  </div>
                )}
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(supplier)} className="text-indigo-400 hover:text-indigo-300">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(supplier.id)} className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <div className="text-xs text-white/50">Қарз</div>
                  <div className={`font-semibold ${supplier.totalDebt > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {supplier.totalDebt} TJS
                  </div>
                </div>
              </div>
            </div>
          ))}
          {suppliers?.length === 0 && !isAdding && (
             <div className="text-white/50 text-sm text-center py-4">Таъминкунандагон ёфт нашуданд.</div>
          )}
        </div>
      )}
    </div>
  );
}
