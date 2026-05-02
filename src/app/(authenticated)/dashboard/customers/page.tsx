'use client';

import React, { useState, useEffect } from 'react';
import { useGetCustomersQuery, useDeleteCustomerMutation } from '@/store/api/customersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  Users, 
  Plus, 
  Phone, 
  CreditCard, 
  Search, 
  Loader2, 
  Edit2, 
  Trash2, 
  Filter,
  DollarSign,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { CustomerModal } from '@/components/customers/CustomerModal';
import { PayDebtModal } from '@/components/customers/PayDebtModal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PremiumSelect } from '@/components/ui/PremiumSelect';
import { useGetStoresQuery } from '@/store/api/storesApi';

export default function CustomersPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: stores = [] } = useGetStoresQuery();
  const { data: customers = [], isLoading } = useGetCustomersQuery({
    storeId: selectedStoreId || undefined,
    q: debouncedSearch || undefined
  });

  const [deleteCustomer, { isLoading: isDeleting }] = useDeleteCustomerMutation();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [payingCustomer, setPayingCustomer] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handlePay = (customer: any) => {
    setPayingCustomer(customer);
    setIsPayModalOpen(true);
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <p className="text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Маълумотнома</p>
          <h1 className="text-4xl font-black text-foreground tracking-tighter uppercase flex items-center gap-3">
            <Users className="w-10 h-10 text-amber-500" />
            Мизоҷон
          </h1>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 transition-all shadow-xl shadow-amber-500/20 active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          МИЗОҶИ НАВ
        </button>
      </header>

      {/* Filtration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl shadow-2xl">
        <div className="md:col-span-7 lg:col-span-8">
          <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 mb-2 block">Ҷустуҷӯи Мизоҷ</label>
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-amber-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Ном ё рақами телефон..."
              className="w-full bg-muted/20 border border-border rounded-2xl py-4 pl-14 pr-6 text-foreground font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="md:col-span-5 lg:col-span-4">
          <PremiumSelect 
            label="Интихоби Мағоза"
            placeholder="Ҳамаи мағозаҳо"
            value={selectedStoreId}
            onChange={setSelectedStoreId}
            icon={<Filter className="w-4 h-4" />}
            options={[
              { value: '', label: 'Ҳамаи мағозаҳо' },
              ...stores.map(s => ({ value: s.id, label: s.name }))
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl shadow-xl hover:border-amber-500/30 transition-all group">
          <div className="text-muted-foreground text-[10px] font-black uppercase tracking-widest mb-2 group-hover:text-amber-500 transition-colors">Ҳамаи Мизоҷон</div>
          <div className="text-4xl font-black text-foreground tracking-tighter">{customers.length}</div>
        </div>
        <div className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl shadow-xl hover:border-red-500/30 transition-all group">
          <div className="text-red-500/50 text-[10px] font-black uppercase tracking-widest mb-2 group-hover:text-red-500 transition-colors">Қарзи Умумӣ</div>
          <div className="text-4xl font-black text-red-500 tracking-tighter">
            {customers.reduce((sum, c) => sum + Number(c.totalDebt || 0), 0).toLocaleString()} <span className="text-sm font-black uppercase tracking-widest ml-1 opacity-50">TJS</span>
          </div>
        </div>
        <div className="bg-amber-500 p-8 rounded-[2.5rem] shadow-xl shadow-amber-500/20 relative overflow-hidden group">
          <DollarSign className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10">
            <div className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-2">Мизоҷони Қарздор</div>
            <div className="text-4xl font-black text-white tracking-tighter">
              {customers.filter(c => Number(c.totalDebt) > 0).length}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card/40 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-xl shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-8 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Мизоҷ</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest">Маълумот</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Қарз</th>
                <th className="px-8 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">Амалҳо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-amber-500 opacity-20" />
                    <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest">Дар ҳоли боргузорӣ...</p>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center">
                    <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                    <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest">Мизоҷон ёфт нашуданд</p>
                  </td>
                </tr>
              ) : customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-muted/30 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-black text-lg border border-amber-500/20">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-black text-foreground tracking-tight group-hover:text-amber-500 transition-colors uppercase text-sm">{customer.name}</div>
                        <div className="text-[10px] text-muted-foreground font-bold mt-0.5">ID: {customer.id.substring(0, 8)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-foreground text-xs font-bold">
                        <Phone className="w-3.5 h-3.5 text-amber-500" />
                        {customer.phone || '—'}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className={`text-lg font-black tracking-tighter ${Number(customer.totalDebt) > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                      {Number(customer.totalDebt || 0).toLocaleString()} <span className="text-[10px] opacity-50 ml-0.5 uppercase tracking-widest">TJS</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      {Number(customer.totalDebt) > 0 && (
                        <button 
                          onClick={() => handlePay(customer)}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/20"
                          title="Пардохти қарз"
                        >
                          <CreditCard size={14} />
                          Пардохт
                        </button>
                      )}
                      <button 
                        onClick={() => handleEdit(customer)}
                        className="p-2.5 text-blue-400 hover:bg-blue-400/10 rounded-xl transition-all border border-transparent hover:border-blue-400/20"
                        title="Таҳрир"
                      >
                        <Edit2 size={16} />
                      </button>
                      {user?.role === 'MANAGER' && (
                        <button 
                          onClick={() => handleDelete(customer.id)}
                          className="p-2.5 text-red-400 hover:bg-red-400/10 rounded-xl transition-all border border-transparent hover:border-red-400/20"
                          title="Нест кардан"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                      <div className="p-2.5 text-muted-foreground group-hover:text-amber-500 transition-colors">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CustomerModal 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        editData={editingCustomer}
      />

      <PayDebtModal 
        isOpen={isPayModalOpen} 
        onClose={() => setIsPayModalOpen(false)} 
        customer={payingCustomer}
      />

      <ConfirmModal 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={confirmDelete}
        title="Нест кардани мизоҷ"
        message="Оё шумо дар ҳақиқат мехоҳед ин мизоҷро нест кунед? Ин амалро баргардонида намешавад."
        isLoading={isDeleting}
      />
    </div>
  );
}
