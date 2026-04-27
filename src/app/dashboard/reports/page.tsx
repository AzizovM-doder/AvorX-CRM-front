'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FileText, Download, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ReportsPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const storeId = user?.storeId;
  const token = useSelector((state: RootState) => state.auth.token);

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const [mounted, setMounted] = useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleDownloadCsv = () => {
    if (!storeId) return;
    const url = `/api/v1/reports/transactions/csv?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`;
    
    // Using fetch to include authorization header if needed, but for simple download a link with token might be easier if backend supports it.
    // However, the cleanest way for CSV is often window.open or a hidden link with the token in params if necessary, 
    // but since we use Bearer token, we should fetch and create a blob.
    
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    });
  };

  const handleDownloadPdf = () => {
    if (!storeId) return;
    const date = new Date().toISOString().split('T')[0];
    const url = `/api/v1/reports/daily-summary/pdf?date=${date}`;
    
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => response.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `daily-summary-${date}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    });
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Business Reports</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Export your data for accounting and auditing</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* CSV Report Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
          >
            <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center mb-6">
              <Download size={24} />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Transactions History</h3>
            <p className="text-zinc-500 text-sm mb-6">Detailed export of all sales and returns in CSV format. Ideal for Excel or external analysis.</p>
            
            <div className="space-y-4 mb-8">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-400 uppercase">Date Range</label>
                <div className="flex gap-2">
                  <input 
                    type="date" 
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                    className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm"
                  />
                  <input 
                    type="date" 
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                    className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleDownloadCsv}
              className="w-full py-3 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Download size={18} />
              Download CSV
            </button>
          </motion.div>

          {/* PDF Report Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
          >
            <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-xl flex items-center justify-center mb-6">
              <FileText size={24} />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Daily Summary Report</h3>
            <p className="text-zinc-500 text-sm mb-6">A formatted PDF summary of today&apos;s performance, including revenue totals and top categories.</p>
            
            <div className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-xl mb-8 border border-zinc-100 dark:border-zinc-700/50">
              <div className="flex items-center gap-3">
                <Calendar className="text-zinc-400" size={18} />
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                  Generate for: {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>

            <button 
              onClick={handleDownloadPdf}
              className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
              <FileText size={18} />
              Generate PDF
            </button>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
