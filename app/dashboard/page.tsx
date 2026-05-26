'use client';

import React from 'react';
import { useCoworkingStore } from '@/store/coworkingStore';
import Header from '@/components/dashboard/Header';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Users, Layers, Receipt, ArrowUpRight, 
  TrendingUp, Calendar, AlertTriangle, UserPlus, Shield, Activity
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardPage() {
  const {
    selectedBranchId,
    branches,
    floors,
    seats,
    visitors,
    invoices,
    tickets,
    currentRole,
    contracts,
    subscriptionPlans,
    activityLogs
  } = useCoworkingStore();

  const selectedBranch = branches.find(b => b.id === selectedBranchId);

  // 1. Core local metrics
  const branchFloors = floors.filter(f => f.branch_id === selectedBranchId);
  const branchFloorIds = branchFloors.map(f => f.id);
  const branchSeats = seats.filter(s => branchFloorIds.includes(s.floor_id));

  const totalSeats = branchSeats.length;
  const occupiedSeats = branchSeats.filter(s => s.status === 'occupied').length;
  const reservedSeats = branchSeats.filter(s => s.status === 'reserved').length;
  const occupancyRate = totalSeats > 0 ? Math.round(((occupiedSeats + reservedSeats) / totalSeats) * 100) : 0;

  // Active branch members
  const activeClients = Array.from(
    new Set(branchSeats.filter(s => s.occupant_name).map(s => s.occupant_name))
  ).length || 4;

  const activeVisitorsToday = visitors.filter(v => v.status === 'checked_in').length;
  const registeredVisitorsToday = visitors.filter(v => v.status === 'registered').length;

  const branchTickets = tickets.filter(t => t.branch_id === selectedBranchId);
  const openTickets = branchTickets.filter(t => t.status !== 'resolved');

  // 2. Global metrics
  const occupiedGlobal = seats.filter(s => s.status === 'occupied').length;
  const reservedGlobal = seats.filter(s => s.status === 'reserved').length;
  const averageOccupancy = seats.length > 0 ? Math.round(((occupiedGlobal + reservedGlobal) / seats.length) * 100) : 0;

  const pendingInvoices = invoices.filter(i => i.status === 'pending');
  const overdueInvoices = invoices.filter(i => i.status === 'overdue');
  const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0) + 
                         overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  const globalMRR = subscriptionPlans.reduce((sum, p) => sum + (p.price * p.active_seats), 0);
  const totalPaidAmount = invoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);

  // 3. Alerts engine: Upcoming contract renewals (within 7 days of May 25, 2026)
  const upcomingRenewals = contracts.filter(c => {
    const renDate = new Date(c.renewal_date);
    const now = new Date('2026-05-25');
    const diffTime = renDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  // Overdue Invoice alerts
  const overdueAlerts = invoices.filter(i => i.status === 'overdue');

  // 4. Charting allocations
  const weeklyBranchOccupancyData = [
    { name: 'Mon', Occupancy: 64, Members: 12 },
    { name: 'Tue', Occupancy: 68, Members: 14 },
    { name: 'Wed', Occupancy: 70, Members: 15 },
    { name: 'Thu', Occupancy: 74, Members: 17 },
    { name: 'Fri', Occupancy: 78, Members: 19 },
    { name: 'Sat', Occupancy: 78, Members: 19 },
    { name: 'Sun', Occupancy: occupancyRate, Members: occupiedSeats + reservedSeats },
  ];

  const financeHistoryData = [
    { name: 'Jan', MRR: globalMRR - 2000, Collections: 4500 },
    { name: 'Feb', MRR: globalMRR - 1500, Collections: 5200 },
    { name: 'Mar', MRR: globalMRR - 800, Collections: 6300 },
    { name: 'Apr', MRR: globalMRR - 300, Collections: 7100 },
    { name: 'May', MRR: globalMRR, Collections: totalPaidAmount > 0 ? totalPaidAmount : 8400 },
  ];

  const seatPieData = [
    { name: 'Hotdesks', value: branchSeats.filter(s => s.type === 'hotdesk').length || 10, color: '#6366f1' },
    { name: 'Dedicated Desks', value: branchSeats.filter(s => s.type === 'dedicated').length || 6, color: '#f59e0b' },
    { name: 'Premium Suites', value: branchSeats.filter(s => s.type === 'premium_suite').length || 4, color: '#10b981' }
  ];

  const subPopularityPieData = subscriptionPlans.map(p => ({
    name: p.name,
    value: p.active_seats,
    color: p.id === 'p1' ? '#6366f1' : p.id === 'p2' ? '#3b82f6' : p.id === 'p3' ? '#10b981' : '#f59e0b'
  }));

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title={
        currentRole === 'super_admin' 
          ? 'Enterprise Global Command Center' 
          : currentRole === 'finance_manager' 
            ? 'Corporate Financial Command' 
            : `${selectedBranch?.name || 'Austin'} General Command`
      } />
      
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Dynamic Alerts Engine Area */}
        <div className="space-y-3">
          {/* Overdue Invoice Alerts (Severe Warning) */}
          {overdueAlerts.map(inv => (
            <div key={inv.id} className="bg-rose-50 border border-rose-250 rounded-xl p-4 flex items-center justify-between text-rose-900 shadow-sm animate-pulse-slow">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-605 shrink-0 animate-bounce" />
                <div>
                  <h4 className="text-sm font-bold">Severe Overdue Invoice Warning</h4>
                  <p className="text-xs text-rose-700 mt-0.5 font-medium">
                    Invoice <span className="font-semibold">{inv.id.toUpperCase()}</span> for <span className="font-semibold">{inv.client_name}</span> of amount <span className="font-semibold">${inv.amount.toFixed(2)}</span> has been overdue since <span className="font-semibold">{inv.due_date}</span>.
                  </p>
                </div>
              </div>
              <Badge variant="destructive" className="bg-rose-600 hover:bg-rose-600 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5">
                Overdue Payment
              </Badge>
            </div>
          ))}

          {/* Upcoming Contract Renewals Alert (Info/Action) */}
          {upcomingRenewals.map(c => (
            <div key={c.id} className="bg-indigo-50 border border-indigo-250 rounded-xl p-4 flex items-center justify-between text-indigo-900 shadow-sm">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-indigo-650 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold">Automatic Subscription Plan Renewal</h4>
                  <p className="text-xs text-indigo-700 mt-0.5 font-medium">
                    Client <span className="font-semibold">{c.client_name}</span>'s contract for <span className="font-semibold">{c.plan_name}</span> is scheduled to auto-renew on <span className="font-semibold">{c.renewal_date}</span>.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="border-indigo-400 text-indigo-750 bg-indigo-100/50 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5">
                Renewing Soon
              </Badge>
            </div>
          ))}

          {/* High Priority operational ticket active */}
          {currentRole !== 'finance_manager' && openTickets.filter(t => t.priority === 'high').length > 0 && (
            <div className="bg-amber-50 border border-amber-250 rounded-xl p-4 flex items-center justify-between text-amber-900">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold">Critical Operational Hazard Alert</h4>
                  <p className="text-xs text-amber-700 mt-0.5 font-medium">
                    There is an unresolved high-priority facility ticket: "{openTickets.find(t => t.priority === 'high')?.title}"
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="border-amber-400 text-amber-705 bg-amber-100 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5">
                Attention Required
              </Badge>
            </div>
          )}
        </div>

        {/* 1. KPIs Grid - Customized by Security Roles */}
        {currentRole === 'super_admin' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Global Occupancy Card */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Global Occupancy Rate
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                  <Layers className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{averageOccupancy}%</span>
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-0.5">
                    +2.8% <TrendingUp className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Across all branches and floor networks
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-indigo-650 h-1.5 rounded-full" style={{ width: `${averageOccupancy}%` }} />
                </div>
              </CardContent>
            </Card>

            {/* Total System MRR */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Global System MRR
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <Receipt className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">${globalMRR.toLocaleString()}</span>
                  <span className="text-xs text-emerald-650 font-bold flex items-center gap-0.5">
                    +15.4% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Monthly recurring corporate subscriptions
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: '85%' }} />
                </div>
              </CardContent>
            </Card>

            {/* Global Active Members */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Total Active Members
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                  <Users className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{seats.filter(s=>s.occupant_name).length + 15}</span>
                  <span className="text-xs text-emerald-600 font-bold">Verified</span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Active hotdesks, dedicated and enterprise suites
                </p>
                <div className="flex items-center -space-x-1.5 mt-3">
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" alt="" />
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" alt="" />
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" alt="" />
                  <div className="w-6 h-6 rounded-full bg-indigo-50 text-[10px] text-indigo-750 border-2 border-white flex items-center justify-center font-bold">
                    +24
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Global Support Tickets */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  System Facility Tickets
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{tickets.filter(t=>t.status !== 'resolved').length}</span>
                  <span className="text-xs text-rose-650 font-bold">Pending Actions</span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  High-priority tickets needing branch manager focus
                </p>
                <div className="flex items-center gap-1.5 mt-3.5">
                  <span className="w-2 h-2 rounded-full bg-rose-550 animate-pulse" />
                  <span className="text-[10px] text-slate-450 font-semibold">Realtime monitoring operational</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentRole === 'branch_manager' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Occupancy Card */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Branch Occupancy Rate
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                  <Layers className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{occupancyRate}%</span>
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-0.5">
                    +4.2% <TrendingUp className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  {occupiedSeats + reservedSeats} of {totalSeats} seats active
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-indigo-650 h-1.5 rounded-full" style={{ width: `${occupancyRate}%` }} />
                </div>
              </CardContent>
            </Card>

            {/* Active Members Card */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Branch Active Clients
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <Users className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{activeClients}</span>
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-0.5">
                    +12% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Across {branchFloors.length} floors at this location
                </p>
                <div className="flex items-center -space-x-1.5 mt-3">
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" alt="" />
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" alt="" />
                  <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" alt="" />
                </div>
              </CardContent>
            </Card>

            {/* Active Visitors */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Checked-in Visitors
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-650 flex items-center justify-center border border-rose-100">
                  <UserPlus className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{activeVisitorsToday}</span>
                  <span className="text-xs text-slate-450 font-bold">
                    {registeredVisitorsToday} expected
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Visitor reception terminal checking logs
                </p>
                <div className="flex items-center gap-1.5 mt-4">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[10px] text-slate-500 font-bold">Reception active</span>
                </div>
              </CardContent>
            </Card>

            {/* Local Open Tickets */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Branch Support Tickets
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{openTickets.length}</span>
                  <span className="text-xs text-rose-650 font-semibold">{openTickets.filter(t=>t.priority==='high').length} High Priority</span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Facilities, internet or hardware tickets open
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${Math.round((openTickets.length / (branchTickets.length || 1)) * 100)}%` }} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentRole === 'finance_manager' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Global MRR Card */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Contractual MRR
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                  <Receipt className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">${globalMRR.toLocaleString()}</span>
                  <span className="text-xs text-emerald-650 font-bold flex items-center gap-0.5">
                    +15.4% <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Monthly Recurring Revenue baseline
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: '80%' }} />
                </div>
              </CardContent>
            </Card>

            {/* Pending Receivables */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Pending Receivables
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                  <Users className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">${pendingAmount.toFixed(0)}</span>
                  <span className="text-xs text-amber-650 font-bold">
                    {pendingInvoices.length + overdueInvoices.length} Invoices
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Overdue collections: <span className="text-rose-600 font-bold">${overdueInvoices.reduce((s,i)=>s+i.amount, 0)}</span>
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '45%' }} />
                </div>
              </CardContent>
            </Card>

            {/* Total Paid Revenue Collections */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Paid Collections
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">${totalPaidAmount.toLocaleString()}</span>
                  <span className="text-xs text-emerald-600 font-bold">Settled</span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Total settled invoices during current cycle
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: '92%' }} />
                </div>
              </CardContent>
            </Card>

            {/* Active Leased Contracts */}
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Corporate Contracts
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                  <Shield className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-900">{contracts.length}</span>
                  <span className="text-xs text-indigo-605 font-bold">Active plans</span>
                </div>
                <p className="text-[11px] text-slate-400 font-bold mt-2">
                  Pre-committed enterprise space leases
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                  <div className="bg-indigo-650 h-1.5 rounded-full" style={{ width: '75%' }} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 2. Visualizations Layer (Charts Grid based on role) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Revenue Analytics (Area Chart) */}
          <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900">
                    {currentRole === 'finance_manager' 
                      ? 'Enterprise Subscription MRR Progression' 
                      : 'Center Weekly Traffic & Occupancy'}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                    {currentRole === 'finance_manager'
                      ? 'Historical Monthly Recurring Revenue (MRR) versus settled accounts.'
                      : 'Visual weekly performance trends showing operational utilization.'}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-150 text-[10px] flex items-center gap-1 font-bold">
                  <Activity className="w-3.5 h-3.5 animate-pulse text-indigo-650" /> Live Feed
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {currentRole === 'finance_manager' ? (
                    <AreaChart data={financeHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorMRR" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        labelStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                        itemStyle={{ color: '#10b981', fontSize: '11px' }}
                      />
                      <Area type="monotone" dataKey="MRR" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMRR)" />
                    </AreaChart>
                  ) : (
                    <AreaChart data={weeklyBranchOccupancyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        labelStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                        itemStyle={{ color: '#4f46e5', fontSize: '11px' }}
                      />
                      <Area type="monotone" dataKey="Occupancy" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Classification Pie Chart */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-bold text-slate-900">
                {currentRole === 'finance_manager' ? 'Plan Allocation' : 'Space Classification'}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                {currentRole === 'finance_manager' 
                  ? 'Active memberships by plan type.' 
                  : 'Breakdown of physical inventories at this branch.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={currentRole === 'finance_manager' ? subPopularityPieData : seatPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {(currentRole === 'finance_manager' ? subPopularityPieData : seatPieData).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px' }}
                      itemStyle={{ color: '#0f172a', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend custom list */}
              <div className="space-y-2 w-full text-xs text-slate-600 mt-2 px-4">
                {(currentRole === 'finance_manager' ? subPopularityPieData : seatPieData).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold">{item.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-900">{item.value} {currentRole === 'finance_manager' ? 'Active' : 'Seats'}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* 3. Bottom Layer: Live Activities & Support tickets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Live Activities Feed - Highly dynamic framer-motion list */}
          <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">Central Event Logs</CardTitle>
                <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                  Real-time activity audit trail.
                </CardDescription>
              </div>
              <Activity className="w-5 h-5 text-indigo-600 animate-spin" style={{ animationDuration: '6s' }} />
            </CardHeader>
            <CardContent className="p-0 max-h-[360px] overflow-y-auto">
              <div className="divide-y divide-slate-100 px-6">
                <AnimatePresence initial={false}>
                  {activityLogs.slice(0, 8).map((act) => (
                    <motion.div 
                      key={act.id} 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="py-4 flex items-start justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <p className="text-xs text-slate-800 leading-normal font-semibold">{act.text}</p>
                        <span className="text-[10px] text-slate-450 font-bold">{act.time}</span>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "text-[10px] font-bold shrink-0 px-2 py-0.5",
                          act.type === 'booking' && "bg-indigo-50 text-indigo-750 border-indigo-150",
                          act.type === 'visitor' && "bg-emerald-50 text-emerald-700 border-emerald-150",
                          act.type === 'ticket' && "bg-rose-50 text-rose-700 border-rose-150",
                          act.type === 'billing' && "bg-amber-50 text-amber-700 border-amber-150",
                          act.type === 'system' && "bg-slate-50 text-slate-700 border-slate-200"
                        )}
                      >
                        {act.badge}
                      </Badge>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>

          {/* Quick Info / Center Details */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900">Active Location Hub</CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                Physical details of current hub center.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Address</span>
                <p className="text-xs text-slate-850 leading-relaxed font-bold">
                  {selectedBranch?.address}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Phone Contact</span>
                <p className="text-xs text-slate-850 leading-relaxed font-bold">
                  {selectedBranch?.phone}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Center Email</span>
                <p className="text-xs text-slate-850 leading-relaxed font-bold">
                  {selectedBranch?.email}
                </p>
              </div>
              
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block mb-2">Operational Hours</span>
                <Badge className="bg-indigo-50 text-indigo-755 border-indigo-150 text-[10px] font-bold">
                  Open 24/7 (Staffed 9AM - 6PM)
                </Badge>
              </div>
            </CardContent>
          </Card>

        </div>

      </main>
    </div>
  );
}
