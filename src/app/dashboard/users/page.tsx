'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useGetStaffQuery, useRemoveStaffMutation } from '@/store/api/usersApi';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Users, UserPlus, Shield, Phone, Trash2, Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { UserModal } from '@/components/users/UserModal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';

export default function UsersPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: staff = [], isLoading } = useGetStaffQuery();
  const [removeStaff, { isLoading: isRemoving }] = useRemoveStaffMutation();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await removeStaff(deleteId).unwrap();
      toast.success('Корманд муваффақона нест карда шуд');
      setDeleteId(null);
    } catch (err) {
      toast.error('Хатогӣ ҳангоми нест кардани корманд');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-space font-bold text-white tracking-tight flex items-center gap-3">
              <Users className="text-purple-500 w-8 h-8" />
              Идоракунии Гурӯҳ
            </h1>
            <p className="text-slate-500 text-sm mt-1">Идоракунии дастрасӣ ва нақшҳои кормандон</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20 active:scale-95"
          >
            <UserPlus className="w-5 h-5" />
            КОРМАНДИ НАВ
          </button>
        </header>

        <UserModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />

        <ConfirmModal 
          isOpen={!!deleteId} 
          onClose={() => setDeleteId(null)} 
          onConfirm={confirmDelete}
          title="Нест кардани корманд"
          message="Оё шумо дар ҳақиқат мехоҳед ин кормандро аз гурӯҳ нест кунед? Дастрасии ӯ ба система қатъ мешавад."
          isLoading={isRemoving}
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Ҳамагӣ</div>
            <div className="text-3xl font-space font-bold text-white">{staff.length}</div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-purple-500/50 text-xs font-bold uppercase tracking-widest mb-1">Менеҷерон</div>
            <div className="text-3xl font-space font-bold text-white">
              {staff.filter(u => u.role === 'MANAGER').length}
            </div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-xl">
            <div className="text-blue-500/50 text-xs font-bold uppercase tracking-widest mb-1">Фурӯшандагон</div>
            <div className="text-3xl font-space font-bold text-white">
              {staff.filter(u => u.role === 'SELLER').length}
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-xl">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Корманд</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Логин (Телефон)</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Нақш</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Амалҳо</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-600">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 opacity-20" />
                    Боргирӣ...
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-600 font-medium">Кормандон ёфт нашуданд</td>
                </tr>
              ) : staff.map((member) => (
                <tr key={member.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-white group-hover:text-purple-500 transition-colors">{member.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-400 text-sm font-mono">
                      <Phone className="w-3.5 h-3.5 text-slate-600" />
                      {member.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {member.role === 'MANAGER' ? (
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-purple-500/10 text-purple-400 text-[10px] font-black rounded-full border border-purple-500/20">
                          <ShieldCheck className="w-3 h-3" /> MANAGER
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-black rounded-full border border-blue-500/20">
                          <ShieldAlert className="w-3 h-3" /> SELLER
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {member.id !== user?.id && (
                      <button 
                        onClick={() => handleDelete(member.id)}
                        className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        title="Нест кардан"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
