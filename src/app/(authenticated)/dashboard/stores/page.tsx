'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Ban,
  CheckCircle2,
  Users,
  BarChart3,
  Store,
  Edit2,
  ArrowRightLeft,
  X,
  Save,
  UserPlus,
  Trash2
} from 'lucide-react';
import { useAdminGetStoresQuery, useUpdateStoreMutation } from '@/store/api/superadminApi';
import { useGetStoresQuery as useGetManagedStoresQuery, useRenameStoreMutation, useDeleteStoreMutation, useCreateStoreMutation as useCreateManagedStoreMutation } from '@/store/api/storesApi';
import { useGetManagedSellersQuery, useMoveSellerMutation } from '@/store/api/usersApi';
import { toast } from 'sonner';
import { Loading } from '@/components/ui/Loading';

export default function StoresPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isAdmin = user?.role === 'SUPERADMIN';
  const isManager = user?.role === 'MANAGER';

  // SuperAdmin Data
  const { data: adminStores, isLoading: adminLoading } = useAdminGetStoresQuery({}, { skip: !isAdmin || !mounted });

  // Manager Data
  const { data: managedStores, isLoading: managedLoading } = useGetManagedStoresQuery(undefined, { skip: !isManager || !mounted });
  const { data: managedSellers, isLoading: sellersLoading } = useGetManagedSellersQuery(undefined, { skip: !isManager || !mounted });
  const [renameStore] = useRenameStoreMutation();
  const [createManagedStore] = useCreateManagedStoreMutation();
  const [deleteStore] = useDeleteStoreMutation();
  const [moveSeller] = useMoveSellerMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [newStoreName, setNewStoreName] = useState('');
  const [createStoreName, setCreateStoreName] = useState('');

  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [sellerToMove, setSellerToMove] = useState<{ id: string, name: string } | null>(null);
  const [targetStoreId, setTargetStoreId] = useState('');

  const handleRename = async (id: string) => {
    if (!newStoreName.trim()) return;
    try {
      await renameStore({ id, name: newStoreName }).unwrap();
      toast.success('Номи мағоза муваффақона иваз карда шуд');
      setEditingStoreId(null);
    } catch (err: any) {
      toast.error('Хатогӣ ҳангоми ивази ном');
    }
  };

  const handleCreateStore = async () => {
    if (!createStoreName.trim()) return;
    try {
      await createManagedStore({ name: createStoreName }).unwrap();
      toast.success('Мағоза бомуваффақият сохта шуд');
      setIsCreateModalOpen(false);
      setCreateStoreName('');
    } catch (err: any) {
      if (err.data?.message === 'STORE_LIMIT_REACHED') {
        toast.error('Шумо ба ҳадди ниҳоии мағозаҳо расидед. Лутфан нақшаи худро такмил диҳед.');
      } else {
        toast.error('Хатогӣ ҳангоми сохтани мағоза');
      }
    }
  };

  const handleDeleteStore = async (id: string) => {
    if (!confirm('Шумо мутмаин ҳастед, ки ин мағозаро нест кардан мехоҳед?')) return;
    try {
      await deleteStore(id).unwrap();
      toast.success('Мағоза муваффақона нест карда шуд');
    } catch (err: any) {
      if (err.data?.message === 'STORE_HAS_INVENTORY') {
        toast.error('Мағоза маҳсулот дорад. Аввал маҳсулотро ба мағозаи дигар интиқол диҳед.', { duration: 5000 });
      } else {
        toast.error('Хатогӣ ҳангоми нест кардани мағоза');
      }
    }
  };

  const handleMoveSeller = async () => {
    if (!sellerToMove || !targetStoreId) return;
    try {
      await moveSeller({ sellerId: sellerToMove.id, storeId: targetStoreId }).unwrap();
      toast.success(`${sellerToMove.name} ба мағозаи нав гузаронида шуд`);
      setIsMoveModalOpen(false);
      setSellerToMove(null);
      setTargetStoreId('');
    } catch (err: any) {
      toast.error('Хатогӣ ҳангоми гузаронидани фурӯшанда');
    }
  };

  if (!mounted) {
    return <Loading fullScreen={false} text="Preparing Stores..." />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest mb-1">
            {isAdmin ? 'Платформа' : 'Идоракунии Мағозаҳо'}
          </p>
          <h2 className="text-4xl font-black text-foreground tracking-tighter uppercase">
            {isAdmin ? 'Мағозаҳои Платформа' : 'Мағозаҳои Ман'}
          </h2>
        </div>
        {(isAdmin || isManager) && (
          <button 
            onClick={() => isAdmin ? setIsModalOpen(true) : setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-6 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-amber-500/25 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            МАҒОЗАИ НАВ
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Managed Stores Section */}
          <div className="bg-card/40 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-sm shadow-2xl">
            <div className="px-10 py-6 border-b border-border bg-muted/30 flex justify-between items-center">
              <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Рӯйхати Мағозаҳо</h3>
              <Store className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="divide-y divide-white/5">
              {(isAdmin ? adminStores?.items : managedStores)?.map((store: any) => (
                <div key={store.id} className="px-10 py-8 hover:bg-muted/30 transition-colors group flex items-center justify-between">
                  <div className="flex items-center gap-5 flex-1">
                    <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xl">
                      {store.name.charAt(0)}
                    </div>
                    {editingStoreId === store.id ? (
                      <div className="flex items-center gap-2 flex-1 max-w-md">
                        <input 
                          autoFocus
                          className="w-full bg-background/50 border border-indigo-500/30 rounded-xl px-4 py-2 text-foreground outline-none focus:ring-2 ring-indigo-500/20 font-bold"
                          value={newStoreName}
                          onChange={(e) => setNewStoreName(e.target.value)}
                        />
                        <button onClick={() => handleRename(store.id)} className="p-2 bg-emerald-500/20 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all">
                          <Save size={18} />
                        </button>
                        <button onClick={() => setEditingStoreId(null)} className="p-2 bg-rose-500/20 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all">
                          <X size={18} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-base font-black text-foreground tracking-tight">{store.name}</p>
                          {isManager && (
                            <div className="flex gap-1">
                              <button 
                                onClick={() => {
                                  setEditingStoreId(store.id);
                                  setNewStoreName(store.name);
                                }}
                                className="p-1.5 text-muted-foreground hover:text-indigo-400 transition-colors"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteStore(store.id)}
                                className="p-1.5 text-muted-foreground hover:text-rose-500 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 font-mono uppercase tracking-widest">
                          ID: {store.id.substring(0, 8)} • {store._count?.sellers || 0} Фурӯшандаҳо
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Аъзоён</div>
                      <div className="flex items-center gap-1 justify-end text-sm font-bold text-foreground">
                        <Users size={14} className="text-indigo-500" />
                        {store._count?.sellers || 0}
                      </div>
                    </div>
                    {store.deletedAt ? (
                      <span className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 text-[10px] font-black border border-rose-500/20">БАСТА</span>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20">ФАЪОЛ</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Managed Sellers Section (Managers only) */}
          {isManager && (
            <div className="bg-card/40 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-sm shadow-2xl">
              <div className="px-10 py-6 border-b border-border bg-muted/30 flex justify-between items-center">
                <h3 className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Фурӯшандагони Ман</h3>
                <Users className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="divide-y divide-white/5">
                {managedSellers?.map((seller) => (
                  <div key={seller.id} className="px-10 py-6 flex items-center justify-between hover:bg-muted/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                        {seller.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-foreground">{seller.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Мағоза: <span className="text-emerald-500">{seller.store?.name ?? '—'}</span></p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setSellerToMove({ id: seller.id, name: seller.name });
                        setIsMoveModalOpen(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-amber-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                      <ArrowRightLeft size={14} />
                      ИВАЗ КАРДАНИ МАҒОЗА
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10">
              <Store size={200} />
            </div>
            <h3 className="text-2xl font-black tracking-tighter uppercase mb-4 leading-none">Нишондиҳандаҳои Умумӣ</h3>
            <div className="space-y-6 relative z-10">
              <div>
                <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mb-1">Мағозаҳои Фаъол</p>
                <p className="text-4xl font-black">{(isAdmin ? adminStores?.items?.length : managedStores?.length) || 0}</p>
              </div>
              <div className="h-px bg-white/10" />
              <div>
                <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mb-1">Фурӯшандагони Умумӣ</p>
                <p className="text-4xl font-black">
                  {isAdmin 
                    ? adminStores?.items?.reduce((acc: number, s: any) => acc + (s._count?.sellers || 0), 0) 
                    : managedStores?.reduce((acc: any, s: any) => acc + (s._count?.sellers || 0), 0) || 0}
                </p>
              </div>
            </div>
          </div>

          {isManager && (
            <Link href="/dashboard/users" className="block p-8 bg-card/40 border border-border rounded-[2.5rem] hover:border-amber-500/30 transition-all group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <UserPlus />
                </div>
                <h4 className="font-black uppercase text-sm tracking-widest">Иловаи Фурӯшанда</h4>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed font-medium">
                Фурӯшандагони навро ба мағозаҳои худ илова кунед ва дастрасии онҳоро идора кунед.
              </p>
            </Link>
          )}
        </div>
      </div>

      {/* Create Store Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" onClick={() => setIsCreateModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-card border border-border rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-border bg-muted/30">
              <h3 className="text-2xl font-black uppercase tracking-tighter">Мағозаи Нав</h3>
              <p className="text-muted-foreground text-sm mt-1 font-medium">Номи мағозаи нави худро ворид кунед</p>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Номи Мағоза</label>
                <input 
                  type="text" 
                  value={createStoreName}
                  onChange={(e) => setCreateStoreName(e.target.value)}
                  placeholder="Масалан: Мағозаи Марказӣ"
                  className="w-full px-6 py-4 rounded-2xl bg-muted/20 border border-border focus:border-amber-500/50 outline-none font-bold transition-all"
                />
              </div>
              <div className="flex gap-4">
                <button onClick={() => setIsCreateModalOpen(false)} className="flex-1 px-6 py-4 rounded-2xl border border-border font-black text-[10px] uppercase tracking-widest">БЕКОР КАРДАН</button>
                <button 
                  onClick={handleCreateStore}
                  disabled={!createStoreName.trim()}
                  className="flex-1 px-6 py-4 rounded-2xl bg-amber-500 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  СОХТАН
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Move Seller Modal */}
      {isMoveModalOpen && sellerToMove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" onClick={() => setIsMoveModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-card border border-border rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-border bg-muted/30">
              <h3 className="text-2xl font-black uppercase tracking-tighter">Гузаронидани Фурӯшанда</h3>
              <p className="text-muted-foreground text-sm mt-1 font-medium">{sellerToMove.name}-ро ба кадом мағоза мегузаронед?</p>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-2">Интихоби Мағоза</label>
                <div className="grid grid-cols-1 gap-3">
                  {managedStores?.map((store) => (
                    <button
                      key={store.id}
                      onClick={() => setTargetStoreId(store.id)}
                      className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                        targetStoreId === store.id 
                          ? 'border-amber-500 bg-amber-500/10 text-foreground' 
                          : 'border-border bg-muted/20 text-muted-foreground hover:border-border/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Store size={18} className={targetStoreId === store.id ? 'text-amber-500' : ''} />
                        <span className="font-bold">{store.name}</span>
                      </div>
                      {targetStoreId === store.id && <CheckCircle2 className="text-amber-500" size={20} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setIsMoveModalOpen(false)} className="flex-1 px-6 py-4 rounded-2xl border border-border font-black text-[10px] uppercase tracking-widest">БЕКОР КАРДАН</button>
                <button 
                  onClick={handleMoveSeller}
                  disabled={!targetStoreId}
                  className="flex-1 px-6 py-4 rounded-2xl bg-amber-500 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  ГӮЗАРОНИДАН
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
