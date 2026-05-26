'use client';

import React, { useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import { useCoworkingStore } from '@/store/coworkingStore';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initializeStore, initialized } = useCoworkingStore();

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  if (!initialized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-650 w-full">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-lg font-bold tracking-wide text-slate-800 animate-pulse">WorkSphere Coworking CRM</h3>
        <p className="text-xs text-slate-400 mt-1.5 animate-pulse">Initializing Multi-Branch Environment...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
