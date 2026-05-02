'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Auth pages handle their own animations via AuthSwiper — skip template transition
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  // Dashboard handles inner-content animations separately so the sidebar stays fixed
  const isDashboardRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/subscription-request');
  
  if (isAuthRoute || isDashboardRoute) return <>{children}</>;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
