import React from 'react';
import { Store, ChevronDown, LayoutGrid } from 'lucide-react';
import { useGetStoresQuery } from '@/store/api/storesApi';

interface StoreSelectorProps {
  selectedStoreId: string | null;
  onSelect: (id: string | null) => void;
}

export const StoreSelector: React.FC<StoreSelectorProps> = ({ selectedStoreId, onSelect }) => {
  const { data: stores } = useGetStoresQuery();

  const selectedStore = stores?.find(s => s.id === selectedStoreId);

  return (
    <div className="relative group">
      <div className="flex flex-wrap gap-1.5 bg-card/40 p-1.5 rounded-2xl border border-border/40 backdrop-blur-xl shadow-inner max-w-full">
        <button 
          onClick={() => onSelect(null)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-black tracking-widest transition-all duration-300 ${
            !selectedStoreId 
              ? 'bg-amber-500 text-white shadow-[0_8px_20px_-4px_rgba(245,158,11,0.4)] scale-[1.02] border border-amber-400/50' 
              : 'text-muted-foreground/70 hover:text-foreground hover:bg-muted/50'
          }`}
        >
          <LayoutGrid size={14} className={!selectedStoreId ? 'animate-pulse' : ''} />
          ҲАМАИ МАҒОЗАҲО
        </button>

        {stores?.map((store) => (
          <button
            key={store.id}
            onClick={() => onSelect(store.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-black tracking-widest transition-all duration-300 ${
              selectedStoreId === store.id
                ? 'bg-amber-500 text-white shadow-[0_8px_20px_-4px_rgba(245,158,11,0.4)] scale-[1.02] border border-amber-400/50'
                : 'text-muted-foreground/70 hover:text-foreground hover:bg-muted/50'
            }`}
          >
            <Store size={14} className={selectedStoreId === store.id ? 'animate-pulse' : ''} />
            {store.name.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
};
