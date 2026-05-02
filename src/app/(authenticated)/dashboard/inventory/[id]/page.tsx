'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetProductByIdQuery } from '@/store/api/productsApi';
import { 
  ArrowLeft, 
  Package, 
  Barcode, 
  TrendingUp, 
  DollarSign, 
  User, 
  Store, 
  Calendar,
  AlertTriangle,
  ChevronRight,
  Info,
  Layers,
  History
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Loading } from '@/components/ui/Loading';
import { Link } from '@/i18n/navigation';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: product, isLoading, error } = useGetProductByIdQuery(id as string);

  if (isLoading) return <Loading />;
  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="bg-red-500/10 p-6 rounded-full">
          <AlertTriangle className="w-12 h-12 text-red-500" />
        </div>
        <h2 className="text-2xl font-space font-bold">Маҳсулот ёфт нашуд</h2>
        <button 
          onClick={() => router.back()}
          className="text-amber-500 hover:underline font-bold"
        >
          Баргаштан ба анбор
        </button>
      </div>
    );
  }

  const stockStatus = Number(product.quantity) <= (product.minStock || 5) 
    ? { label: 'МИҚДОРИ КАМ', color: 'text-red-400', bg: 'bg-red-400/10' }
    : { label: 'ДАР АНБОР', color: 'text-emerald-400', bg: 'bg-emerald-400/10' };

  return (
    <div className="space-y-8 pb-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard/inventory" className="hover:text-amber-500 transition-colors">Анбор</Link>
        <ChevronRight size={14} />
        <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="p-3 bg-card border border-border rounded-2xl hover:bg-muted transition-all active:scale-95"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl md:text-4xl font-space font-bold text-foreground tracking-tight">
                {product.name}
              </h1>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest ${stockStatus.bg} ${stockStatus.color}`}>
                {stockStatus.label}
              </span>
            </div>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Barcode size={14} />
              {product.barcode || 'БЕ ШТРИХКОД'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl relative overflow-hidden group"
            >
              <Layers className="absolute -right-4 -bottom-4 w-24 h-24 text-amber-500/5 group-hover:text-amber-500/10 transition-all duration-500" />
              <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-2">Миқдор</div>
              <div className="text-4xl font-space font-bold text-foreground">{product.quantity}</div>
              <div className="text-[10px] text-muted-foreground mt-2 uppercase">Ҳадди ақал: {product.minStock || 5} шт</div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl relative overflow-hidden group"
            >
              <DollarSign className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-500/5 group-hover:text-emerald-500/10 transition-all duration-500" />
              <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-2">Нархи фурӯш</div>
              <div className="text-4xl font-space font-bold text-foreground">{Number(product.maxPrice).toLocaleString()} <span className="text-sm text-muted-foreground uppercase">TJS</span></div>
              <div className="text-[10px] text-muted-foreground mt-2 uppercase">Ҳадди ақал: {Number(product.minPrice).toLocaleString()} TJS</div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card/40 border border-border p-6 rounded-[2rem] backdrop-blur-xl relative overflow-hidden group"
            >
              <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 text-blue-500/5 group-hover:text-blue-500/10 transition-all duration-500" />
              <div className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-2">Нархи харид</div>
              <div className="text-4xl font-space font-bold text-foreground">{Number(product.costPrice).toLocaleString()} <span className="text-sm text-muted-foreground uppercase">TJS</span></div>
              <div className="text-[10px] text-muted-foreground mt-2 uppercase">Маржа: {(((Number(product.maxPrice) - Number(product.costPrice)) / Number(product.costPrice)) * 100).toFixed(1)}%</div>
            </motion.div>
          </div>

          {/* Description */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl space-y-4"
          >
            <div className="flex items-center gap-2 text-foreground font-bold">
              <Info className="text-amber-500" size={20} />
              Тавсифи маҳсулот
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {product.description || 'Тавсиф ворид нашудааст. Шумо метавонед онро тавассути тугмаи таҳрир илова кунед.'}
            </p>
          </motion.div>

          {/* Activity/History Placeholder */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl space-y-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-foreground font-bold">
                <History className="text-blue-500" size={20} />
                Таърихи амалиётҳо
              </div>
              <button className="text-xs text-blue-400 font-bold hover:underline">ДИДАНИ ҲАМА</button>
            </div>
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground text-center space-y-2">
              <History size={40} className="opacity-10" />
              <p className="text-sm">Амалиёте ёфт нашуд</p>
            </div>
          </motion.div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card/40 border border-border p-8 rounded-[2.5rem] backdrop-blur-xl space-y-6"
          >
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-500">
                  <Store size={20} />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Мағоза</div>
                  <div className="font-bold text-foreground">{product.store?.name || 'AvorX Center'}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                  <User size={20} />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Таъминкунанда</div>
                  <div className="font-bold text-foreground">{product.supplier?.name || '—'}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500">
                  <Calendar size={20} />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Санаи воридот</div>
                  <div className="font-bold text-foreground">
                    {new Date().toLocaleDateString('tj-TJ', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border">
              <button className="w-full bg-foreground text-background py-4 rounded-2xl font-bold hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2">
                <History size={18} />
                ҲИСОБОТИ ПУРРА
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-amber-500/5 border border-amber-500/20 p-8 rounded-[2.5rem] backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 text-amber-500 font-bold mb-3">
              <AlertTriangle size={20} />
              Огоҳӣ
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Ин маҳсулот {Number(product.quantity) <= (product.minStock || 5) ? 'ба охир расида истодааст' : 'дар миқдори кофӣ мавҷуд аст'}. 
              Лутфан, сари вақт харидро анҷом диҳед.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
