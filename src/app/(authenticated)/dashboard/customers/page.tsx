'use client';

import React, { useState } from 'react';

import { useGetCustomersQuery, useCreateCustomerMutation, useDeleteCustomerMutation } from '@/store/api/customersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Users, Plus, Phone, CreditCard, Search, Loader2, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CustomerModal } from '@/components/customers/CustomerModal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { StoreSelector } from '@/components/dashboard/StoreSelector';

export default function CustomersPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const { data: customers = [], isLoading } = useGetCustomersQuery(
    selectedStoreId ? { storeId: selectedStoreId } : undefined
  );
  const [deleteCustomer, { isLoading: isDeleting }] = useDeleteCustomerMutation();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCustomer(deleteId).unwrap();
      toast.success('Мизоҷ муваффақона нест карда шуд');
      setDeleteId(null);
    } catch (err) {
      toast.error('Хатогӣ ҳангоми нест кардани мизоҷ');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
  };

  return (
    <>
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-space font-bold text-foreground tracking-tight flex items-center gap-3">
              <Users className="text-amber-500 w-8 h-8" />
              Мизоҷон
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Идоракунии пойгоҳи мизоҷон ва қарзҳо</p>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            {user?.role === 'MANAGER' && (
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
              МИЗОҶИ НАВ
            </button>
          </div>
        </header>

        <CustomerModal 
          isOpen={isModalOpen} 
          onClose={closeModal} 
          editData={editingCustomer}
        />

        <ConfirmModal 
          isOpen={!!deleteId} 
          onClose={() => setDeleteId(null)} 
          onConfirm={confirmDelete}
          title="Нест кардани мизоҷ"
          message="Оё шумо дар ҳақиқат мехоҳед ин мизоҷро нест кунед? Ин амалро баргардонида намешавад."
          isLoading={isDeleting}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-1">Умумӣ</div>
            <div className="text-3xl font-space font-bold text-foreground">{customers.length}</div>
          </div>
          <div className="bg-card/40 border border-border p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-amber-500/50 text-xs font-bold uppercase tracking-widest mb-1">Қарзи умумӣ</div>
            <div className="text-3xl font-space font-bold text-amber-500">
              {customers.reduce((sum, c) => sum + Number(c.totalDebt || 0), 0).toLocaleString()} <span className="text-sm font-sans">сомонӣ</span>
            </div>
          </div>
        </div>

        <div className="bg-card/40 border border-border rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Ном</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Телефон</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">Қарз</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase tracking-widest text-right">Амалҳо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-medium">Мизоҷон ёфт нашуданд</td>
                </tr>
              ) : customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-foreground group-hover:text-amber-500 transition-colors">{customer.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                      {customer.phone || '—'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className={`font-space font-bold ${Number(customer.totalDebt) > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {Number(customer.totalDebt || 0).toLocaleString()} сомонӣ
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* Only MANAGER can edit/delete - SELLER can only add new */}
                      {user?.role === 'MANAGER' && (
                        <>
                          <button 
                            onClick={() => handleEdit(customer)}
                            className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                            title="Таҳрир"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(customer.id)}
                            className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                            title="Нест кардан"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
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
