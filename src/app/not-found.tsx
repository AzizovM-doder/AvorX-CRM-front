'use client';

import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
          <div className="relative bg-card border border-border p-8 rounded-[40px] shadow-2xl">
            <ShieldAlert className="w-20 h-20 text-indigo-500 mx-auto mb-6" />
            <h1 className="text-6xl font-black text-foreground mb-2">404</h1>
            <p className="text-muted-foreground font-medium uppercase tracking-widest text-sm">Саҳифа ёфт нашуд ё дастрасӣ нест</p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-muted-foreground text-sm leading-relaxed">
            Шояд шумо ба ин саҳифа ҳуқуқи дастрасӣ надоред ва ё ин саҳифа вуҷуд надорад. 
            Лутфан бо администратор тамос гиред.
          </p>
          
          <Link 
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            БА САҲИФАИ АСОСӢ
          </Link>
        </div>
      </div>
    </div>
  );
}
