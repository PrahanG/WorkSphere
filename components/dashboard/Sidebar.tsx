'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Map, UserCheck, 
  Receipt, Wrench, ChevronLeft, ChevronRight, Layers, LogOut,
  Briefcase, Users as UsersIcon, Network
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCoworkingStore } from '@/store/coworkingStore';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<any>;
}

const navItems: NavItem[] = [
  { name: 'Analytics Hub', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Interactive Map', href: '/dashboard/floor-map', icon: Map },
  { name: 'Visitors Log', href: '/dashboard/visitors', icon: UserCheck },
  { name: 'Billing & Invoices', href: '/dashboard/billing', icon: Receipt },
  { name: 'Support Tickets', href: '/dashboard/tickets', icon: Wrench },
  { name: 'Leads & Onboarding', href: '/dashboard/leads', icon: Briefcase },
  { name: 'Ops & Team Chat', href: '/dashboard/operations', icon: UsersIcon },
  { name: 'CMS & Integrations', href: '/dashboard/integrations', icon: Network },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const { 
    currentRole, 
    selectedTenantId, 
    tenants, 
    currentUser, 
    mobileSidebarOpen, 
    setMobileSidebarOpen 
  } = useCoworkingStore();

  const selectedTenant = tenants.find(t => t.id === selectedTenantId);
  const accent = selectedTenant?.accent_color || 'indigo';

  const accentClasses = {
    indigo: {
      bg: 'bg-indigo-600',
      text: 'text-indigo-600',
      activeText: 'text-indigo-600',
      activeBorder: 'border-indigo-600',
      shadow: 'shadow-indigo-600/10',
    },
    emerald: {
      bg: 'bg-emerald-600',
      text: 'text-emerald-600',
      activeText: 'text-emerald-600',
      activeBorder: 'border-emerald-600',
      shadow: 'shadow-emerald-600/10',
    },
    violet: {
      bg: 'bg-violet-600',
      text: 'text-violet-600',
      activeText: 'text-violet-600',
      activeBorder: 'border-violet-600',
      shadow: 'shadow-violet-600/10',
    }
  };

  const activeColor = accentClasses[accent] || accentClasses.indigo;

  const filteredNavItems = navItems.filter((item) => {
    if (currentRole === 'customer') {
      return item.name === 'Analytics Hub' || item.name === 'Interactive Map' || item.name === 'Support Tickets';
    }
    if (currentRole === 'finance_manager') {
      return item.name === 'Analytics Hub' || item.name === 'Billing & Invoices';
    }
    if (currentRole === 'branch_manager') {
      return item.name !== 'Billing & Invoices' && item.name !== 'CMS & Integrations';
    }
    return true; // super_admin sees all
  });

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 76 : 260 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden md:flex flex-col h-screen sticky top-0 left-0 bg-white border-r border-slate-200 z-20 text-slate-700 shrink-0"
      >
        {/* Sidebar Header Logo */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200">
          <Link href="/dashboard" className="flex items-center gap-3 select-none">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shadow-lg text-white font-bold shrink-0",
              activeColor.bg,
              activeColor.shadow
            )}>
              <Layers className="w-5 h-5 text-indigo-100" />
            </div>
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="font-bold text-lg text-slate-800 tracking-wide"
                >
                  {selectedTenant ? selectedTenant.name : 'WorkSphere CRM'}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded bg-slate-100 border border-slate-200 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav Menu */}
        <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href} className="block relative group">
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold transition-all relative z-10 cursor-pointer",
                    isActive 
                      ? activeColor.activeText 
                      : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/50"
                  )}
                >
                  <Icon className={cn("w-5 h-5 shrink-0 transition-transform", isActive ? activeColor.activeText : "text-slate-450 group-hover:scale-105")} />
                  
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                {/* Active Pill */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavBackground"
                    className={cn(
                      "absolute inset-0 bg-slate-100/90 border-l-2 rounded-lg -z-0",
                      activeColor.activeBorder
                    )}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
              alt="Profile Avatar"
              className="w-9 h-9 rounded-full border border-slate-200 shrink-0 object-cover"
            />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="flex-1 overflow-hidden"
                >
                  <div className="flex flex-col">
                    <h4 className="text-sm font-semibold text-slate-800 truncate">{currentUser?.name}</h4>
                    <span className="text-[10px] text-indigo-650 font-bold tracking-wider uppercase mt-0.5">
                      {currentRole === 'super_admin' ? 'Super Admin' : currentRole === 'branch_manager' ? 'Floor Manager' : currentRole === 'finance_manager' ? 'Finance Manager' : 'Workspace Customer'}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!isCollapsed && (
              <button className="p-1.5 rounded hover:bg-slate-100 text-slate-450 hover:text-rose-600 cursor-pointer transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Mobile Sliding Sidebar Drawer Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black z-30 md:hidden"
            />
            {/* Sliding Drawer */}
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[260px] bg-white z-45 md:hidden flex flex-col shadow-2xl text-slate-700"
            >
              {/* Sidebar Header Logo */}
              <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200">
                <Link href="/dashboard" className="flex items-center gap-3 select-none" onClick={() => setMobileSidebarOpen(false)}>
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shadow-lg text-white font-bold shrink-0",
                    activeColor.bg,
                    activeColor.shadow
                  )}>
                    <Layers className="w-5 h-5 text-indigo-100" />
                  </div>
                  <span className="font-bold text-lg text-slate-800 tracking-wide">
                    {selectedTenant ? selectedTenant.name : 'WorkSphere CRM'}
                  </span>
                </Link>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded bg-slate-100 border border-slate-200 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Nav Menu */}
              <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
                {filteredNavItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link 
                      key={item.href} 
                      href={item.href} 
                      onClick={() => setMobileSidebarOpen(false)}
                      className="block relative group"
                    >
                      <div
                        className={cn(
                          "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold transition-all relative z-10 cursor-pointer",
                          isActive 
                            ? activeColor.activeText 
                            : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/50"
                        )}
                      >
                        <Icon className={cn("w-5 h-5 shrink-0 transition-transform", isActive ? activeColor.activeText : "text-slate-450 group-hover:scale-105")} />
                        <span>{item.name}</span>
                      </div>
                      {isActive && (
                        <div
                          className={cn(
                            "absolute inset-0 bg-slate-100/90 border-l-2 rounded-lg -z-0",
                            activeColor.activeBorder
                          )}
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* User Section */}
              <div className="p-4 border-t border-slate-200 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
                    alt="Profile Avatar"
                    className="w-9 h-9 rounded-full border border-slate-200 shrink-0 object-cover"
                  />
                  <div className="flex-grow overflow-hidden">
                    <div className="flex flex-col">
                      <h4 className="text-sm font-semibold text-slate-800 truncate">{currentUser?.name}</h4>
                      <span className="text-[10px] text-indigo-650 font-bold tracking-wider uppercase mt-0.5">
                        {currentRole === 'super_admin' ? 'Super Admin' : currentRole === 'branch_manager' ? 'Floor Manager' : currentRole === 'finance_manager' ? 'Finance Manager' : 'Workspace Customer'}
                      </span>
                    </div>
                  </div>
                  <button className="p-1.5 rounded hover:bg-slate-100 text-slate-450 hover:text-rose-605 cursor-pointer transition-colors">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
