'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: 'danger' | 'warning' | 'info';
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'ТАСДИҚ', 
  cancelText = 'ЛАҒВ',
  isLoading = false,
  variant = 'danger'
}: ConfirmModalProps) {
  const variantStyles = {
    danger: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      icon: 'text-red-500',
      button: 'bg-red-500 hover:bg-red-600 shadow-red-500/20'
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      icon: 'text-amber-500',
      button: 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20'
    },
    info: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      icon: 'text-blue-500',
      button: 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20'
    }
  };

  const style = variantStyles[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden p-8 text-center"
          >
            <div className={`w-20 h-20 ${style.bg} ${style.border} border rounded-[32px] flex items-center justify-center mx-auto mb-6`}>
              <AlertTriangle className={`w-10 h-10 ${style.icon}`} />
            </div>

            <h3 className="text-2xl font-space font-bold text-foreground mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed mb-8">{message}</p>

            <div className="flex gap-4">
              <button 
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 bg-muted hover:bg-muted text-foreground font-bold py-4 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button 
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 ${style.button} text-foreground font-bold py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2`}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
