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
      <div className="flex gap-2 bg-card/50 p-1.5 rounded-2xl border border-border/50 backdrop-blur-md">
        <button 
          onClick={() => onSelect(null)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            !selectedStoreId 
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' 
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          }`}
        >
          <LayoutGrid size={16} />
          ҲАМАИ МАҒОЗАҲО
        </button>

        {stores?.map((store) => (
          <button
            key={store.id}
            onClick={() => onSelect(store.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              selectedStoreId === store.id
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <Store size={16} />
            {store.name}
          </button>
        ))}
      </div>
    </div>
  );
};
