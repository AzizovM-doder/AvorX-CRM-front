'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Save, CheckCircle2, XCircle } from 'lucide-react';
import { 
  useGetAllRolePermissionsQuery, 
  useUpdateRolePermissionsMutation 
} from '@/store/api/superadminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const AVAILABLE_PAGES = [
  { path: '/dashboard/pos', name: 'POS (Фурӯш)', category: 'Оператсионӣ' },
  { path: '/dashboard/customers', name: 'Мизоҷон', category: 'Оператсионӣ' },
  { path: '/dashboard/inventory', name: 'Анбор', category: 'Оператсионӣ' },
  { path: '/dashboard/procurement', name: 'Таъминот', category: 'Оператсионӣ' },
  { path: '/dashboard/promo', name: 'Промокодҳо', category: 'Маркетинг' },
  { path: '/dashboard/ai-chat', name: 'AI Чат', category: 'Интеллект' },
  { path: '/dashboard/analytics', name: 'Аналитика', category: 'Ҳисобот' },
  { path: '/dashboard/reports', name: 'Ҳисоботҳо', category: 'Ҳисобот' },
  { path: '/dashboard/users', name: 'Идоракунии Гурӯҳ', category: 'Танзимот' },
  { path: '/dashboard/admin', name: 'Назорати Умумӣ (Platform)', category: 'Платформа' },
  { path: '/dashboard/stores', name: 'Идоракунии Мағозаҳо', category: 'Платформа' },
  { path: '/dashboard/subscriptions', name: 'Обунаҳо ва Тарифҳо', category: 'Платформа' },
  { path: '/dashboard/audit', name: 'Таърихи Амалҳо', category: 'Платформа' },
  { path: '/dashboard/requests', name: 'Дархостҳои Обуна', category: 'Платформа' },
];

export default function PermissionsPage() {
  const { data: rolePermissions, isLoading } = useGetAllRolePermissionsQuery();
  const [savingRole, setSavingRole] = useState<string | null>(null);
  const [updateRolePermissions] = useUpdateRolePermissionsMutation();
  const [localPermissions, setLocalPermissions] = useState<any[]>([]);

  useEffect(() => {
    if (rolePermissions) {
      setLocalPermissions(rolePermissions);
    }
  }, [rolePermissions]);

  const handleToggle = (role: string, path: string) => {
    setLocalPermissions(prev => prev.map(rp => {
      if (rp.role === role) {
        const hasPath = rp.pages.includes(path);
        const newPages = hasPath 
          ? rp.pages.filter((p: string) => p !== path)
          : [...rp.pages, path];
        return { ...rp, pages: newPages };
      }
      return rp;
    }));
  };

  const handleSave = async (role: string) => {
    const rp = localPermissions.find(p => p.role === role);
    if (!rp) return;

    setSavingRole(role);
    try {
      await updateRolePermissions({ role, pages: rp.pages }).unwrap();
      toast.success(`Ҳуқуқҳои дастрасии ${role} бомуваффақият сабт шуданд! ✅`, {
        description: 'Тағйирот пас аз навсозии саҳифа барои корбарон фаъол мешавад.'
      });
    } catch (err) {
      toast.error('Хатогӣ ҳангоми сабт ❌');
    } finally {
      setSavingRole(null);
    }
  };

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const categories = Array.from(new Set(AVAILABLE_PAGES.map(p => p.category)));

  return (
    <div className="space-y-8 pb-12">
      <header>
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-indigo-500/10 rounded-2xl">
            <ShieldAlert className="w-8 h-8 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-3xl font-space font-bold text-foreground tracking-tight">Идоракунии Дастрасӣ</h1>
            <p className="text-muted-foreground text-sm font-medium">Танзими саҳифаҳо барои ҳар як нақши корбар (Role-Based Access)</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {localPermissions.map((rp) => (
          <div key={rp.role} className="bg-card/40 border border-border rounded-[32px] overflow-hidden backdrop-blur-xl">
            <div className="p-8 border-b border-border flex items-center justify-between bg-background/30">
              <div>
                <h3 className="text-2xl font-space font-bold text-foreground uppercase tracking-wider">{rp.role}</h3>
                <p className="text-muted-foreground text-sm mt-1">Интихоби саҳифаҳои дастрас барои ин нақш</p>
              </div>
              <button
                onClick={() => handleSave(rp.role)}
                disabled={savingRole === rp.role}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
              >
                <Save className="w-5 h-5" />
                {savingRole === rp.role ? 'САБТ...' : 'САБТ КАРДАН'}
              </button>
            </div>

            <div className="p-8">
              <div className="space-y-8">
                {categories.map(category => (
                  <div key={category}>
                    <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">{category}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {AVAILABLE_PAGES.filter(p => p.category === category).map(page => {
                        const isSelected = rp.pages.includes(page.path);
                        return (
                          <button
                            key={page.path}
                            onClick={() => handleToggle(rp.role, page.path)}
                            className={cn(
                              "flex items-center justify-between p-4 rounded-2xl border transition-all text-left group",
                              isSelected 
                                ? "bg-indigo-500/10 border-indigo-500/50 text-foreground" 
                                : "bg-background/50 border-border text-muted-foreground hover:border-border"
                            )}
                          >
                            <span className="font-medium text-sm">{page.name}</span>
                            {isSelected ? (
                              <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-muted-foreground group-hover:text-slate-700" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
