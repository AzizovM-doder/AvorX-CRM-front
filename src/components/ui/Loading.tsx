'use client';

import React from 'react';

interface LoadingProps {
  fullScreen?: boolean;
  text?: string;
}

export function Loading({ fullScreen = true, text = 'Loading...' }: LoadingProps) {
  return (
    <div className={`${fullScreen ? 'min-h-screen' : 'h-[50vh]'} bg-[#020617] flex items-center justify-center w-full`}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
        {text && (
          <div className="text-amber-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">
            {text}
          </div>
        )}
      </div>
    </div>
  );
}
