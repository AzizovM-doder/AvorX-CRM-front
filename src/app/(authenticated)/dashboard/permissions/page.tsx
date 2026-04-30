'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Save, CheckCircle2, XCircle, Crown, UserCog, User } from 'lucide-react';
import { 
  useGetAllRolePermissionsQuery, 
  useUpdateRolePermissionsMutation 
} from '@/store/api/superadminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const AVAILABLE_PAGES = [
  { path: '/dashboard', name: 'Асосӣ (Dashboard)', category: 'Асосӣ' },
  { path: '/dashboard/pos', name: 'POS (Фурӯш)', category: 'Оператсионӣ' },
  { path: '/dashboard/customers', name: 'Мизоҷон', category: 'Оператсионӣ' },
  { path: '/dashboard/inventory', name: 'Анбор', category: 'Оператсионӣ' },
  { path: '/dashboard/history', name: 'Таърих', category: 'Оператсионӣ' },
  { path: '/dashboard/returns', name: 'Бозгашт', category: 'Оператсионӣ' },
  { path: '/dashboard/defective', name: 'Корношоям', category: 'Оператсионӣ' },
  { path: '/dashboard/procurement', name: 'Таъминот', category: 'Оператсионӣ' },
  { path: '/dashboard/promo', name: 'Промокодҳо', category: 'Маркетинг' },
  { path: '/dashboard/ai-chat', name: 'AI Чат', category: 'Интеллект' },
  { path: '/dashboard/analytics', name: 'Аналитика', category: 'Ҳисобот' },
  { path: '/dashboard/reports', name: 'Ҳисоботҳо', category: 'Ҳисобот' },
  { path: '/dashboard/users', name: 'Идоракунии Гурӯҳ', category: 'Танзимот' },
  { path: '/dashboard/subscriptions', name: 'Обунаҳо ва Тарифҳо', category: 'Танзимот' },
  { path: '/dashboard/settings', name: 'Танзимот', category: 'Танзимот' },
  { path: '/dashboard/permissions', name: 'Идоракунии Дастрасӣ', category: 'Платформа' },
  { path: '/dashboard/admin', name: 'Назорати Умумӣ', category: 'Платформа' },
  { path: '/dashboard/stores', name: 'Идоракунии Мағозаҳо', category: 'Платформа' },
  { path: '/dashboard/audit', name: 'Таърихи Амалҳо', category: 'Платформа' },
  { path: '/dashboard/requests', name: 'Дархостҳои Обуна', category: 'Платформа' },
];

const ROLE_CONFIG: Record<string, { label: string; icon: typeof Crown; color: string; bgColor: string }> = {
  SUPERADMIN: { label: 'Администратор', icon: Crown, color: 'text-rose-500', bgColor: 'bg-rose-500/10 border-rose-500/30' },
  MANAGER: { label: 'Мудир', icon: UserCog, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10 border-indigo-500/30' },
  SELLER: { label: 'Фурӯшанда', icon: User, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10 border-emerald-500/30' },
};

export default function PermissionsPage() {
  const { data: rolePermissions, isLoading } = useGetAllRolePermissionsQuery();
  const [savingRole, setSavingRole] = useState<string | null>(null);
  const [updateRolePermissions] = useUpdateRolePermissionsMutation();
  const [localPermissions, setLocalPermissions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('SUPERADMIN');

  useEffect(() => {
    if (rolePermissions) {
      setLocalPermissions(rolePermissions);
      // Set default tab to first role
      if (rolePermissions.length > 0 && !rolePermissions.find((r: any) => r.role === activeTab)) {
        setActiveTab(rolePermissions[0].role);
      }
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
      toast.success(`Ҳуқуқҳои дастрасии ${ROLE_CONFIG[role]?.label || role} бомуваффақият сабт шуданд! ✅`, {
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

  const activeRp = localPermissions.find((rp: any) => rp.role === activeTab);
  const categories = Array.from(new Set(AVAILABLE_PAGES.map(p => p.category)));
  const roleConfig = ROLE_CONFIG[activeTab];
  const RoleIcon = roleConfig?.icon || ShieldAlert;

  return (
    <div className="space-y-6 pb-12">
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

      {/* Role Tabs */}
      <div className="flex gap-2 border-b border-border pb-0">
        {localPermissions.map((rp: any) => {
          const config = ROLE_CONFIG[rp.role];
          const TabIcon = config?.icon || ShieldAlert;
          const isActive = activeTab === rp.role;
          return (
            <button
              key={rp.role}
              onClick={() => setActiveTab(rp.role)}
              className={cn(
                "flex items-center gap-2.5 px-5 py-3 text-sm font-bold transition-all border-b-2 -mb-px",
                isActive
                  ? `${config?.color || 'text-foreground'} border-current`
                  : "text-muted-foreground border-transparent hover:text-foreground"
              )}
            >
              <TabIcon className="w-4 h-4" />
              {config?.label || rp.role}
              <span className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-black",
                isActive ? config?.bgColor : "bg-muted"
              )}>
                {rp.pages.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Role Panel */}
      {activeRp && (
        <div className="bg-card/40 border border-border rounded-[32px] overflow-hidden backdrop-blur-xl">
          <div className="p-6 border-b border-border flex items-center justify-between bg-background/30">
            <div className="flex items-center gap-3">
              <div className={cn("p-2.5 rounded-2xl border", roleConfig?.bgColor)}>
                <RoleIcon className={cn("w-6 h-6", roleConfig?.color)} />
              </div>
              <div>
                <h3 className="text-2xl font-space font-bold text-foreground uppercase tracking-wider">{roleConfig?.label || activeRp.role}</h3>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {activeRp.pages.length} саҳифаи дастрас аз {AVAILABLE_PAGES.length}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleSave(activeRp.role)}
              disabled={savingRole === activeRp.role}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
            >
              <Save className="w-5 h-5" />
              {savingRole === activeRp.role ? 'САБТ...' : 'САБТ КАРДАН'}
            </button>
          </div>

          <div className="p-6">
            <div className="space-y-8">
              {categories.map(category => {
                const pagesInCategory = AVAILABLE_PAGES.filter(p => p.category === category);
                return (
                  <div key={category}>
                    <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">{category}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {pagesInCategory.map(page => {
                        const isSelected = activeRp.pages.includes(page.path);
                        return (
                          <button
                            key={page.path}
                            onClick={() => handleToggle(activeRp.role, page.path)}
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
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
