'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Option {
  value: string;
  label: string;
}

interface PremiumSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  icon?: React.ReactNode;
}

export const PremiumSelect: React.FC<PremiumSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  className,
  icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={cn("space-y-1.5", className)} ref={containerRef}>
      {label && (
        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-full bg-background/50 border border-border rounded-2xl py-3 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500/50 transition-all font-bold text-sm text-foreground flex items-center gap-3",
            icon ? "pl-11" : "pl-5",
            isOpen && "border-amber-500/50 ring-2 ring-amber-500/30"
          )}
        >
          {icon && (
            <div className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 transition-colors pointer-events-none",
              isOpen || value ? "text-amber-500" : "text-muted-foreground"
            )}>
              {icon}
            </div>
          )}
          
          <span className={cn("block truncate", !value && "text-muted-foreground font-medium")}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-hover:text-foreground transition-colors pointer-events-none">
            <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isOpen && "rotate-180")} />
          </div>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute z-[100] w-full mt-2 bg-card/95 border border-border/50 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden py-2"
            >
              <div className="max-h-[240px] overflow-y-auto scrollbar-hide">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all relative group/item",
                      value === option.value 
                        ? "bg-amber-500/10 text-amber-500 font-bold" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <span className="relative z-10">{option.label}</span>
                    {value === option.value && (
                      <Check className="w-4 h-4 relative z-10" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 to-amber-500/0 group-hover/item:from-amber-500/5 transition-all duration-300" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
