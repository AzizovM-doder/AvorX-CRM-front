'use client';

import React from 'react';
import { 
  useGetAIInventoryHealthQuery 
} from '@/store/api/analyticsApi';
import { 
  useGenerateAISuggestionsMutation 
} from '@/store/api/procurementApi';
import { useAppSelector } from '@/store/hooks';
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  ChevronRight,
  ArrowRight,
  PlusCircle,
  Truck
} from 'lucide-react';
import { toast } from 'sonner';

export const AISuggestedOrders = () => {
  const storeId = useAppSelector((state) => state.auth.user?.storeId);
  const { data: health, isLoading: isHealthLoading } = useGetAIInventoryHealthQuery({ storeId: storeId! }, {
    skip: !storeId
  });
  const [generateDrafts, { isLoading: isGenerating }] = useGenerateAISuggestionsMutation();

  const criticalItems = health?.filter(item => item.status === 'CRITICAL') || [];
  const warningItems = health?.filter(item => item.status === 'WARNING') || [];

  const handleGenerate = async () => {
    if (!storeId) return;
    try {
      await generateDrafts(storeId).unwrap();
      toast.success('Лоиҳаҳои фармоиш бомуваффақият сохта шуданд');
    } catch (error) {
      toast.error('Хатогӣ ҳангоми сохтани лоиҳаҳо');
    }
  };

  if (isHealthLoading) {
    return (
      <div className="animate-pulse bg-card/50 border border-border rounded-2xl p-6 h-64 flex items-center justify-center">
        <div className="text-muted-foreground flex flex-col items-center gap-3">
          <Sparkles className="w-8 h-8 animate-spin" />
          <p>Таҳлили анбор тавассути AI...</p>
        </div>
      </div>
    );
  }

  if (!health || health.length === 0) return null;

  return (
    <div className="relative group overflow-hidden bg-card/50 backdrop-blur-xl border border-border rounded-3xl p-6 transition-all duration-500 hover:border-indigo-500/30">
      {/* Background Decorative Gradient */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none transition-all duration-700 group-hover:bg-indigo-500/10" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground tracking-tight">AI Procurement Suggestions</h3>
              <p className="text-muted-foreground text-sm">Таҳлили интеллектуалии анбор ва пешниҳодҳо</p>
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={isGenerating || criticalItems.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all duration-300 shadow-lg shadow-indigo-500/20 active:scale-95 group/btn"
          >
            {isGenerating ? (
              <div className="w-5 h-5 border-2 border-muted border-t-foreground rounded-full animate-spin" />
            ) : (
              <PlusCircle className="w-5 h-5 group-hover/btn:rotate-90 transition-transform duration-300" />
            )}
            <span>Эҷоди лоиҳаҳои фармоиш</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Summary Cards */}
          <div className="bg-muted/40 border border-border/50 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-2.5 bg-rose-500/10 rounded-xl border border-rose-500/20">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Ҳолати критикӣ</p>
              <p className="text-2xl font-bold text-foreground">{criticalItems.length} маҳсулот</p>
            </div>
          </div>

          <div className="bg-muted/40 border border-border/50 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20">
              <Package className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Огоҳиномаҳо</p>
              <p className="text-2xl font-bold text-foreground">{warningItems.length} маҳсулот</p>
            </div>
          </div>

          <div className="bg-muted/40 border border-border/50 rounded-2xl p-4 flex items-center gap-4">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">Оптимизатсия</p>
              <p className="text-2xl font-bold text-foreground">Автоматӣ</p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <h4 className="text-muted-foreground font-semibold text-sm flex items-center gap-2 px-1">
            <ArrowRight className="w-4 h-4 text-indigo-400" />
            Маҳсулоти афзалиятнок барои фармоиш
          </h4>
          
          <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {criticalItems.slice(0, 5).map((item: any) => (
              <div 
                key={item.productId}
                className="group/item flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/60 border border-border/50 rounded-2xl transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-card rounded-xl flex items-center justify-center border border-border">
                    <Package className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-foreground font-medium group-hover/item:text-indigo-300 transition-colors">{item.name}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Truck className="w-3 h-3" /> {item.supplierName}
                      </span>
                      <span className="text-muted-foreground">|</span>
                      <span>Runway: <span className="text-rose-400 font-bold">{item.daysRemaining} рӯз</span></span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-foreground font-bold">{item.currentStock} <span className="text-muted-foreground font-normal text-xs uppercase">боқӣ</span></p>
                  <p className="text-xs text-rose-500 font-medium">Критикӣ</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(51, 65, 85, 0.8);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.5);
        }
      `}</style>
    </div>
  );
};
