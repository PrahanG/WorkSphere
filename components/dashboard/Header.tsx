'use client';

import React from 'react';
import { Bell, Globe, CheckCheck, Menu, User, Settings, LogOut, Check, ShieldAlert, Building2 } from 'lucide-react';
import { useCoworkingStore } from '@/store/coworkingStore';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger,
  DropdownMenuGroup
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const {
    branches,
    selectedBranchId,
    setSelectedBranchId,
    notifications,
    markAllNotificationsRead,
    currentUser,
    selectedTenantId,
    currentRole,
    tenants,
    switchTenant,
    switchRole,
    setMobileSidebarOpen
  } = useCoworkingStore();

  const selectedBranch = branches.find(b => b.id === selectedBranchId);
  const selectedTenant = tenants.find(t => t.id === selectedTenantId);
  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 px-6 flex items-center justify-between">
      {/* Mobile Drawer Trigger Placeholder / Page Title */}
      <div className="flex items-center gap-3">
        <Button 
          onClick={() => setMobileSidebarOpen(true)}
          variant="ghost" 
          size="icon" 
          className="md:hidden text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Tenant Switcher Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button 
                variant="outline" 
                size="sm" 
                className="bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer h-9 px-3"
              >
                <Building2 className={cn(
                  "w-4 h-4 shrink-0",
                  selectedTenant?.accent_color === 'indigo' && "text-indigo-600",
                  selectedTenant?.accent_color === 'emerald' && "text-emerald-600",
                  selectedTenant?.accent_color === 'violet' && "text-violet-600"
                )} />
                <span className="max-w-[120px] md:max-w-none truncate font-medium">
                  {selectedTenant ? selectedTenant.name : 'Select Tenant'}
                </span>
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="bg-white border-slate-200 text-slate-800 w-56 shadow-lg">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-slate-400 font-normal text-xs px-2.5 py-1.5">
                Switch Organization
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-100" />
              {tenants.map((tenant) => (
                <DropdownMenuItem 
                  key={tenant.id} 
                  onClick={() => switchTenant(tenant.id)}
                  className={cn(
                    "cursor-pointer flex items-center justify-between py-2 px-2.5 rounded-md text-sm hover:bg-slate-50",
                    tenant.id === selectedTenantId && "bg-slate-50 font-semibold"
                  )}
                >
                  <span className={cn(
                    tenant.id === selectedTenantId && "font-bold text-slate-900"
                  )}>{tenant.name}</span>
                  {tenant.id === selectedTenantId && <Check className="w-4 h-4 text-indigo-600" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Static Security Role Badge (Non-switchable in Navigation Bar) */}
        <Badge variant="outline" className={cn(
          "text-[10px] font-extrabold tracking-wider uppercase h-9 px-3 flex items-center gap-1.5 border select-none",
          currentRole === 'super_admin' && "bg-rose-50 text-rose-705 border-rose-200/80 shadow-sm shadow-rose-100",
          currentRole === 'branch_manager' && "bg-emerald-50 text-emerald-705 border-emerald-200/80 shadow-sm shadow-emerald-100",
          currentRole === 'finance_manager' && "bg-amber-50 text-amber-705 border-amber-200/80 shadow-sm shadow-amber-100",
          currentRole === 'customer' && "bg-indigo-50 text-indigo-705 border-indigo-200/80 shadow-sm shadow-indigo-100"
        )}>
          <ShieldAlert className={cn(
            "w-3.5 h-3.5",
            currentRole === 'super_admin' && "text-rose-600",
            currentRole === 'branch_manager' && "text-emerald-605",
            currentRole === 'finance_manager' && "text-amber-600",
            currentRole === 'customer' && "text-indigo-600"
          )} />
          {currentRole === 'super_admin' 
            ? 'Super Admin' 
            : currentRole === 'branch_manager' 
              ? 'Floor Manager' 
              : currentRole === 'finance_manager' 
                ? 'Finance Manager' 
                : 'Workspace Customer'}
        </Badge>

        {/* Branch Selector Dropdown (Locked for Floor Manager) */}
        {currentRole === 'super_admin' || currentRole === 'finance_manager' || currentRole === 'customer' ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer h-9 px-3"
                >
                  <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="max-w-[120px] md:max-w-none truncate font-medium">
                    {selectedBranch ? selectedBranch.name : 'Select Branch'}
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="bg-white border-slate-200 text-slate-800 w-56 shadow-lg">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-slate-400 font-normal text-xs px-2.5 py-1.5">
                  Switch Operations Branch
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100" />
                {branches.map((branch) => (
                  <DropdownMenuItem 
                    key={branch.id} 
                    onClick={() => setSelectedBranchId(branch.id)}
                    className={cn(
                      "cursor-pointer flex items-center justify-between py-2 px-2.5 rounded-md text-sm hover:bg-slate-50",
                      branch.id === selectedBranchId && "bg-indigo-50 text-indigo-700 font-semibold"
                    )}
                  >
                    <span className={cn(
                      branch.id === selectedBranchId && "font-bold"
                    )}>{branch.name}</span>
                    {branch.id === selectedBranchId && <Check className="w-4 h-4 text-indigo-600" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-slate-50/50 border-slate-200 text-slate-450 cursor-not-allowed flex items-center gap-2 h-9 px-3"
            disabled
          >
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="max-w-[150px] md:max-w-none truncate font-bold text-slate-550">
              {selectedBranch ? selectedBranch.name : 'Austin Downtown'} (Assigned Hub)
            </span>
          </Button>
        )}

        {/* Notifications Icon with Dynamic List Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-full h-9 w-9 shrink-0 cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-550 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="bg-white border-slate-200 text-slate-800 w-80 p-0 shadow-xl">
            <div className="flex items-center justify-between p-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                Notifications
                {unreadNotifications.length > 0 && (
                  <Badge variant="destructive" className="text-[10px] bg-rose-50 hover:bg-rose-50 border-rose-200 text-rose-600 font-semibold px-1.5 py-0.5">
                    {unreadNotifications.length} New
                  </Badge>
                )}
              </span>
              {unreadNotifications.length > 0 && (
                <Button 
                  onClick={() => markAllNotificationsRead()}
                  variant="ghost" 
                  size="sm" 
                  className="h-7 text-xs text-indigo-600 hover:text-indigo-750 hover:bg-indigo-50 cursor-pointer flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Read all
                </Button>
              )}
            </div>
            
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No notifications yet.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={cn(
                      "p-3 text-xs leading-normal transition-all",
                      !notif.read ? "bg-indigo-50/40 border-l-2 border-indigo-650 text-slate-900 font-medium" : "text-slate-500"
                    )}
                  >
                    <div className="flex justify-between items-start mb-0.5">
                      <span className="font-bold text-slate-800">{notif.title}</span>
                      <span className="text-[10px] text-slate-450 shrink-0">
                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500">{notif.message}</p>
                  </div>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Account Settings Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" className="relative h-9 w-9 rounded-full shrink-0 p-0 cursor-pointer">
                <Avatar className="h-9 w-9 border border-slate-200">
                  <AvatarImage src={currentUser?.avatar_url || ''} className="object-cover" />
                  <AvatarFallback className="bg-indigo-550 text-indigo-100 text-xs font-bold">
                    {currentUser?.name ? currentUser.name.split(' ').map(n=>n[0]).join('') : 'AM'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="bg-white border-slate-200 text-slate-800 w-56 shadow-xl">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col p-2.5">
                <span className="font-semibold text-sm text-slate-900">{currentUser?.name}</span>
                <span className="text-xs text-slate-450 font-normal truncate mt-0.5">{currentUser?.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-100" />
              <DropdownMenuItem className="cursor-pointer py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700">
                <User className="w-4 h-4 text-slate-400" />
                <span>My Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700">
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Branch Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-100" />
              <DropdownMenuItem className="cursor-pointer py-2 hover:bg-slate-50 flex items-center gap-2 text-rose-600 hover:text-rose-700 font-medium">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
