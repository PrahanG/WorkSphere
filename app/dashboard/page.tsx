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
  TrendingUp, Calendar, AlertTriangle, UserPlus, Shield, Activity,
  Bot, Sparkles, Clock, Brain, MessageSquare, ChevronRight, Send, CheckCircle2,
  CalendarDays, Zap, ShieldAlert, BadgeInfo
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
    bookings,
    visitors,
    invoices,
    tickets,
    currentRole,
    contracts,
    subscriptionPlans,
    activityLogs,
    selectedTenantId,
    tenants,
    currentUser,
    roomBookings
  } = useCoworkingStore();

  const selectedBranch = branches.find(b => b.id === selectedBranchId);

  // Tenant Accent Theme resolution
  const selectedTenant = tenants.find(t => t.id === selectedTenantId);
  const accent = selectedTenant?.accent_color || 'indigo';

  const accentClasses = {
    indigo: {
      bg: 'bg-indigo-600',
      text: 'text-indigo-600',
      activeText: 'text-indigo-600',
      activeBorder: 'border-indigo-600',
      shadow: 'shadow-indigo-600/10',
      hex: '#4f46e5',
      light: '#e0e7ff',
      med: '#818cf8',
    },
    emerald: {
      bg: 'bg-emerald-600',
      text: 'text-emerald-600',
      activeText: 'text-emerald-600',
      activeBorder: 'border-emerald-600',
      shadow: 'shadow-emerald-600/10',
      hex: '#059669',
      light: '#d1fae5',
      med: '#34d399',
    },
    violet: {
      bg: 'bg-violet-600',
      text: 'text-violet-600',
      activeText: 'text-violet-600',
      activeBorder: 'border-violet-600',
      shadow: 'shadow-violet-600/10',
      hex: '#7c3aed',
      light: '#f5f3ff',
      med: '#a78bfa',
    }
  };

  const activeColor = accentClasses[accent] || accentClasses.indigo;
  const accentHex = activeColor.hex;
  const accentLight = activeColor.light;
  const accentMed = activeColor.med;

  // View States
  const [activeTab, setActiveTab] = React.useState<'operations' | 'ai_command'>('operations');
  const [chatInput, setChatInput] = React.useState('');
  const [chatMessages, setChatMessages] = React.useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    { sender: 'ai', text: 'Hello! I am your AI-powered Customer Support Bot. Ask me anything about center occupancy, invoicing, active tickets, or booking spaces.', time: '10:00 AM' }
  ]);
  const [isTyping, setIsTyping] = React.useState(false);

  // Chat message logic calling Google Gemini API
  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg = { sender: 'user' as const, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);
    
    try {
      const context = {
        userName: currentUser?.name,
        userEmail: currentUser?.email,
        branchName: selectedBranch?.name,
        branchAddress: selectedBranch?.address,
        branchPhone: selectedBranch?.phone,
        branchEmail: selectedBranch?.email,
        occupancyRate,
        occupiedSeats: occupiedSeats + reservedSeats,
        totalSeats,
        activeSeatName: myActiveSeat?.name,
        reservationsCount: myTotalReservations,
        openTicketsCount: myOpenTickets,
        outstandingBalance: myOutstandingAmount
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: updatedMessages.slice(1, -1),
          context
        })
      });

      const data = await response.json();
      const aiMsg = { 
        sender: 'ai' as const, 
        text: data.text || "Sorry, I am having trouble connecting right now.", 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const aiMsg = { 
        sender: 'ai' as const, 
        text: "I encountered a network connection error. Please try again.", 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Dynamic Heatmap generation
  const heatmapGrid = React.useMemo(() => {
    return Array.from({ length: 7 }, (_, dayIdx) => {
      return Array.from({ length: 24 }, (_, weekIdx) => {
        return (dayIdx * 3 + weekIdx * 7) % 5;
      });
    });
  }, []);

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

  // 4. Customer-specific calculations
  const myActiveSeat = seats.find(s => s.occupant_name === currentUser?.name);
  const mySeatBookings = bookings.filter(b => b.status === 'active' && (b.user_id === currentUser?.id || b.user_name === currentUser?.name));
  const myRoomBookings = roomBookings.filter(rb => rb.status === 'active' && (rb.user_id === currentUser?.id || rb.user_name === currentUser?.name));
  const myTotalReservations = mySeatBookings.length + myRoomBookings.length;
  const myTotalTickets = tickets.filter(t => t.created_by === currentUser?.id || t.created_by_name === currentUser?.name);
  const myOpenTickets = myTotalTickets.filter(t => t.status !== 'resolved').length;
  const myInvoices = invoices.filter(i => i.client_name === currentUser?.name || i.client_id === currentUser?.id);
  const myOutstandingAmount = myInvoices.filter(i => i.status !== 'paid').reduce((sum, inv) => sum + inv.amount, 0);

  // Filter central logs based on customer role privacy
  const filteredActivityLogs = React.useMemo(() => {
    if (currentRole === 'customer') {
      return activityLogs.filter(log => 
        log.text.toLowerCase().includes(currentUser?.name?.toLowerCase() || '') || 
        log.text.toLowerCase().includes('diana')
      );
    }
    return activityLogs;
  }, [activityLogs, currentRole, currentUser]);

  // Charting allocations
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

  // AI Forecasting datasets
  const aiForecastingData = [
    { name: 'Jan', Actual: 68, Forecast: 68 },
    { name: 'Feb', Actual: 72, Forecast: 71 },
    { name: 'Mar', Actual: 75, Forecast: 74 },
    { name: 'Apr', Actual: 78, Forecast: 79 },
    { name: 'May', Actual: occupancyRate > 0 ? occupancyRate : 82, Forecast: 81 },
    { name: 'Jun', Actual: null, Forecast: 84 },
    { name: 'Jul', Actual: null, Forecast: 86 },
    { name: 'Aug', Actual: null, Forecast: 89 },
    { name: 'Sep', Actual: null, Forecast: 91 },
    { name: 'Oct', Actual: null, Forecast: 92 },
    { name: 'Nov', Actual: null, Forecast: 90 },
    { name: 'Dec', Actual: null, Forecast: 88 },
  ];

  // Finance MRR & Collections Forecasting projection
  const collectionsForecastingData = [
    { name: 'Jan', MRR: 6200, Collections: 5800 },
    { name: 'Feb', MRR: 6400, Collections: 6100 },
    { name: 'Mar', MRR: 6800, Collections: 6500 },
    { name: 'Apr', MRR: 7100, Collections: 6900 },
    { name: 'May', MRR: globalMRR, Collections: totalPaidAmount > 0 ? totalPaidAmount : 7400 },
    { name: 'Jun', MRR: globalMRR + 500, Collections: globalMRR + 200 },
    { name: 'Jul', MRR: globalMRR + 1000, Collections: globalMRR + 700 },
    { name: 'Aug', MRR: globalMRR + 1500, Collections: globalMRR + 1100 },
    { name: 'Sep', MRR: globalMRR + 2000, Collections: globalMRR + 1600 },
    { name: 'Oct', MRR: globalMRR + 2500, Collections: globalMRR + 2100 },
    { name: 'Nov', MRR: globalMRR + 2800, Collections: globalMRR + 2400 },
    { name: 'Dec', MRR: globalMRR + 3200, Collections: globalMRR + 2900 }
  ];

  const leadScoringData = [
    { id: 1, name: 'Bruce Wayne', budget: '$15,000/mo', score: 96, status: 'Hot', factors: 'Seeking 40+ seat premium office suite, ready to close' },
    { id: 2, name: 'Clark Kent', budget: '$600/mo', score: 89, status: 'Hot', factors: 'Interested in quiet pods dedicated desks, matches space availability' },
    { id: 3, name: 'Peter Parker', budget: '$150/mo', score: 78, status: 'Warm', factors: 'Freelance hotdesk user, matches off-peak pricing promotions' },
    { id: 4, name: 'Selina Kyle', budget: '$2,500/mo', score: 62, status: 'Warm', factors: 'Requested 4-person suite, premium meeting room usage expected' },
    { id: 5, name: 'Lex Luthor', budget: '$8,000/mo', score: 47, status: 'Cold', factors: 'Demands custom physical partitioning, low probability matching' }
  ];

  // Custom Finance Billing CRM Expected cash inflow
  const billingLeadsData = [
    { id: 1, name: 'Oscorp lease renewal', deposit: '$8,500', status: 'Pending Alert', probability: '34% probability', date: 'Jun 15' },
    { id: 2, name: 'Daily Planet dedicated desk', deposit: '$450', status: 'Reviewing proposal', probability: '58% probability', date: 'Jun 28' },
    { id: 3, name: 'Wayne Enterprises expansion', deposit: '$12,000', status: 'Approved Inflow', probability: '95% probability', date: 'Jul 02' },
    { id: 4, name: 'Stark Industries extension', deposit: '$9,800', status: 'Approved Inflow', probability: '91% probability', date: 'Jul 10' }
  ];

  const churnRenewalData = [
    { company: 'Oscorp Corp', renewalDate: '2026-06-15', probability: 34, riskStatus: 'Critical Churn Risk', utilization: '12%', recommendation: 'Schedule immediate executive touchpoint; offer custom amenities discount.', badgeColor: 'bg-rose-50 border-rose-250 text-rose-900' },
    { company: 'Daily Planet', renewalDate: '2026-06-28', probability: 58, riskStatus: 'Moderate Churn Risk', utilization: '45%', recommendation: 'Promote meeting room credits upgrade bundle to encourage desk presence.', badgeColor: 'bg-amber-50 border-amber-250 text-amber-900' },
    { company: 'Wayne Enterprises', renewalDate: '2026-07-02', probability: 95, riskStatus: 'High Renewal Prob', utilization: '88%', recommendation: 'Offer automated multi-year extension with premium parking package.', badgeColor: 'bg-emerald-50 border-emerald-250 text-emerald-900' },
    { company: 'Stark Industries', renewalDate: '2026-07-10', probability: 91, riskStatus: 'High Renewal Prob', utilization: '91%', recommendation: 'Propose automated enterprise expansion for additional quiet pods.', badgeColor: 'bg-emerald-50 border-emerald-250 text-emerald-900' }
  ];

  const productivityMetrics = [
    { name: 'Aditi Sharma', resolvedCount: 18, avgTime: '1.2 hrs', satisfaction: '98%', status: 'Peak Performer' },
    { name: 'Jarvis (AI Bot)', resolvedCount: 32, avgTime: '0.2 hrs', satisfaction: '100%', status: 'AI Autopilot' },
    { name: 'Peter Parker', resolvedCount: 8, avgTime: '4.5 hrs', satisfaction: '90%', status: 'On Track' },
    { name: 'Clark Kent', resolvedCount: 11, avgTime: '3.1 hrs', satisfaction: '94%', status: 'On Track' }
  ];

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title={
        currentRole === 'super_admin' 
          ? 'Enterprise Global Command Center' 
          : currentRole === 'finance_manager' 
            ? 'Corporate Financial Command' 
            : currentRole === 'customer'
              ? 'My Coworking Workspace Portal'
              : `${selectedBranch?.name || 'Austin'} General Command`
      } />
      
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Dynamic Alerts Engine Area (Only visible to admin and finance managers) */}
        {currentRole !== 'customer' && (
          <div className="space-y-3">
            {/* Overdue Invoice Alerts (Severe Warning) */}
            {overdueAlerts.map(inv => (
              <div key={inv.id} className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center justify-between text-rose-900 shadow-sm animate-pulse-slow">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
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
              <div key={c.id} className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between text-indigo-900 shadow-sm">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold">Automatic Subscription Plan Renewal</h4>
                    <p className="text-xs text-indigo-700 mt-0.5 font-medium">
                      Client <span className="font-semibold">{c.client_name}</span>'s contract for <span className="font-semibold">{c.plan_name}</span> is scheduled to auto-renew on <span className="font-semibold">{c.renewal_date}</span>.
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="border-indigo-400 text-indigo-700 bg-indigo-100/50 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5">
                  Renewing Soon
                </Badge>
              </div>
            ))}

            {/* High Priority operational ticket active */}
            {currentRole !== 'finance_manager' && openTickets.filter(t => t.priority === 'high').length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between text-amber-900">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold">Critical Operational Hazard Alert</h4>
                    <p className="text-xs text-amber-700 mt-0.5 font-medium">
                      There is an unresolved high-priority facility ticket: "{openTickets.find(t => t.priority === 'high')?.title}"
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="border-amber-400 text-amber-700 bg-amber-100 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5">
                  Attention Required
                </Badge>
              </div>
            )}
          </div>
        )}

        {/* View Toggle Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {currentRole === 'customer' ? 'Member Workstation Hub' : 'Operational Command'}
            </h2>
            <p className="text-xs text-slate-500">
              {currentRole === 'customer' 
                ? 'Manage seat bookings, report workspace issues, and chat with AI customer support.' 
                : 'Monitor coworking metrics, system events, and AI forecasts.'}
            </p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl w-fit self-start sm:self-auto border border-slate-200 shadow-inner">
            <button
              onClick={() => setActiveTab('operations')}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                activeTab === 'operations' 
                  ? "bg-white text-slate-900 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Layers className="w-3.5 h-3.5" />
              {currentRole === 'customer' ? 'My Hub Summary' : 'Core Operations'}
            </button>
            <button
              onClick={() => setActiveTab('ai_command')}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                activeTab === 'ai_command' 
                  ? "bg-white text-slate-900 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Brain className="w-3.5 h-3.5 text-indigo-650 animate-pulse" />
              {currentRole === 'customer' ? 'AI Customer Support' : 'AI & BI Command View'}
            </button>
          </div>
        </div>

        {activeTab === 'operations' ? (
          <>
            {/* 1. KPIs Grid - Customized logically by Roles */}
            {currentRole === 'super_admin' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Across all branches and floor networks</p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${averageOccupancy}%` }} />
                    </div>
                  </CardContent>
                </Card>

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
                      <span className="text-xs text-emerald-655 font-bold flex items-center gap-0.5">
                        +15.4% <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Monthly recurring corporate subscriptions</p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                      <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: '85%' }} />
                    </div>
                  </CardContent>
                </Card>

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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Active hotdesks, dedicated and enterprise suites</p>
                    <div className="flex items-center -space-x-1.5 mt-3">
                      <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" alt="" />
                      <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" alt="" />
                      <img className="w-6 h-6 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" alt="" />
                    </div>
                  </CardContent>
                </Card>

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
                      <span className="text-xs text-rose-655 font-bold">Pending Actions</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold mt-2">High-priority tickets needing branch manager focus</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {currentRole === 'branch_manager' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">{occupiedSeats + reservedSeats} of {totalSeats} seats active</p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${occupancyRate}%` }} />
                    </div>
                  </CardContent>
                </Card>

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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Across {branchFloors.length} floors at this location</p>
                  </CardContent>
                </Card>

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
                      <span className="text-xs text-slate-450 font-bold">{registeredVisitorsToday} expected</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Visitor reception terminal checking logs</p>
                  </CardContent>
                </Card>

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
                      <span className="text-xs text-rose-650 font-semibold">{openTickets.filter(t=>t.priority==='high').length} High</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Facilities, internet or hardware tickets open</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {currentRole === 'finance_manager' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Monthly Recurring Revenue baseline</p>
                  </CardContent>
                </Card>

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
                      <span className="text-xs text-amber-655 font-bold">{pendingInvoices.length + overdueInvoices.length} Invoices</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Overdue collections: <span className="text-rose-600 font-bold">${overdueInvoices.reduce((s,i)=>s+i.amount, 0)}</span></p>
                  </CardContent>
                </Card>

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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Total settled invoices during current cycle</p>
                  </CardContent>
                </Card>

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
                    <p className="text-[11px] text-slate-400 font-bold mt-2">Pre-committed enterprise space leases</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {currentRole === 'customer' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Active Desk Card */}
                <Card className="bg-white border-slate-200 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                      Active Spatial Booking
                    </CardTitle>
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                      <Layers className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                        {myActiveSeat ? myActiveSeat.name : 'No Active Seat'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-405 font-semibold mt-2 leading-relaxed">
                      {myActiveSeat ? `${selectedBranch?.name || 'Austin'} Hub • ${myActiveSeat.type}` : 'Reserve a workstation in the Floor Map'}
                    </p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                      <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: myActiveSeat ? '100%' : '0%' }} />
                    </div>
                  </CardContent>
                </Card>

                {/* My Total Bookings Card */}
                <Card className="bg-white border-slate-200 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                      My Core Reservations
                    </CardTitle>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold tracking-tight text-slate-900">{myTotalReservations}</span>
                      <span className="text-xs text-emerald-650 font-bold">Active</span>
                    </div>
                    <p className="text-[11px] text-slate-405 font-semibold mt-2 leading-normal">
                      {mySeatBookings.length} workstation and {myRoomBookings.length} meeting room reservations
                    </p>
                  </CardContent>
                </Card>

                {/* Logged Tickets Card */}
                <Card className="bg-white border-slate-200 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                      Logged Facility Issues
                    </CardTitle>
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-650 flex items-center justify-center border border-rose-100">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold tracking-tight text-slate-900">{myOpenTickets}</span>
                      <span className="text-xs text-rose-650 font-bold">Pending Actions</span>
                    </div>
                    <p className="text-[11px] text-slate-455 font-semibold mt-2 leading-relaxed">
                      Total tickets logged: {myTotalTickets.length} ({myTotalTickets.length - myOpenTickets} resolved)
                    </p>
                  </CardContent>
                </Card>

                {/* Billed Outstanding Card */}
                <Card className="bg-white border-slate-200 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                      Plan Billed Total
                    </CardTitle>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-650 flex items-center justify-center border border-amber-100">
                      <Receipt className="w-4 h-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold tracking-tight text-slate-900">${myOutstandingAmount}</span>
                      <span className="text-xs text-amber-655 font-bold">Billed</span>
                    </div>
                    <p className="text-[11px] text-slate-405 font-semibold mt-2">
                      Coworking active subscription dues
                    </p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3">
                      <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: myOutstandingAmount > 0 ? '50%' : '0%' }} />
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
                          : currentRole === 'customer'
                            ? 'Center Off-Peak Traffic Analytics'
                            : 'Center Weekly Traffic & Occupancy'}
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        {currentRole === 'finance_manager'
                          ? 'Historical Monthly Recurring Revenue (MRR) versus settled accounts.'
                          : currentRole === 'customer'
                            ? 'Weekly branch utilization flow showing off-peak visitor thresholds.'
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
                              <stop offset="5%" stopColor={accentHex} stopOpacity={0.2}/>
                              <stop offset="95%" stopColor={accentHex} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                            labelStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                            itemStyle={{ color: accentHex, fontSize: '11px' }}
                          />
                          <Area type="monotone" dataKey="Occupancy" stroke={accentHex} strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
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
                  <div className="space-y-2 w-full text-xs text-slate-650 mt-2 px-4">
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
                    <CardTitle className="text-sm font-bold text-slate-900">
                      {currentRole === 'customer' ? 'My Activity History' : 'Central Event Logs'}
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                      {currentRole === 'customer' ? 'Real-time trace of your workspace actions.' : 'Real-time activity audit trail.'}
                    </CardDescription>
                  </div>
                  <Activity className="w-5 h-5 text-indigo-650 animate-spin" style={{ animationDuration: '6s' }} />
                </CardHeader>
                <CardContent className="p-0 max-h-[360px] overflow-y-auto">
                  <div className="divide-y divide-slate-100 px-6">
                    <AnimatePresence initial={false}>
                      {filteredActivityLogs.slice(0, 8).map((act) => (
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
                            <span className="text-[10px] text-slate-400 font-bold">{act.time}</span>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "text-[10px] font-bold shrink-0 px-2 py-0.5",
                              act.type === 'booking' && "bg-indigo-50 text-indigo-700 border-indigo-150",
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
                    {filteredActivityLogs.length === 0 && (
                      <div className="py-8 text-center text-xs text-slate-400 font-semibold leading-normal">
                        No activity records found for your account.
                      </div>
                    )}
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
                    <p className="text-xs text-slate-800 leading-relaxed font-bold">
                      {selectedBranch?.address}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Phone Contact</span>
                    <p className="text-xs text-slate-800 leading-relaxed font-bold">
                      {selectedBranch?.phone}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Center Email</span>
                    <p className="text-xs text-slate-800 leading-relaxed font-bold">
                      {selectedBranch?.email}
                    </p>
                  </div>
                  
                  <div className="pt-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold block mb-2">Operational Hours</span>
                    <Badge className="bg-indigo-50 text-indigo-700 border-indigo-150 text-[10px] font-bold">
                      Open 24/7 (Staffed 9AM - 6PM)
                    </Badge>
                  </div>
                </CardContent>
              </Card>

            </div>
          </>
        ) : (
          <div className="space-y-6">
            
            {/* AI & BI Tab: Logically Filtered Views */}
            {currentRole === 'customer' && (
              <>
                {/* Customer View: Chatbot & Branch Utilization Flow */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Forecasting/Traffic Chart */}
                  <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" style={{ animationDuration: '4s' }} />
                            AI Branch Traffic Flow Forecast
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                            Plan your visits: projected weekly branch occupancy levels.
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-150 text-[10px] font-bold">
                          Best Days: Weekends & Mon
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-between">
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={aiForecastingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={accentHex} stopOpacity={0.25}/>
                                <stop offset="95%" stopColor={accentHex} stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px' }}
                              labelStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                              itemStyle={{ fontSize: '11px' }}
                            />
                            <Area type="monotone" dataKey="Forecast" stroke={accentHex} strokeWidth={2.5} fillOpacity={1} fill="url(#colorActual)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* AI Support Bot (Exclusive to Customer) */}
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col h-[400px] lg:h-auto">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white", activeColor.bg)}>
                            <Bot className="w-4 h-4" />
                          </div>
                          <div>
                            <CardTitle className="text-sm font-bold text-slate-900">AI Customer Support Bot</CardTitle>
                            <CardDescription className="text-[10px] text-slate-405 font-bold">Simulator Terminal</CardDescription>
                          </div>
                        </div>
                        <Badge className="bg-emerald-50 text-emerald-705 border-emerald-100 text-[9px] uppercase font-bold tracking-wider">
                          Online
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-grow overflow-y-auto p-4 space-y-3 flex flex-col bg-slate-50/50 max-h-[220px]">
                      {chatMessages.map((msg, i) => (
                        <div key={i} className={cn("flex flex-col max-w-[85%] rounded-2xl px-3 py-2 text-xs shadow-sm",
                          msg.sender === 'user' 
                            ? "bg-slate-900 text-white self-end rounded-tr-none" 
                            : "bg-white text-slate-800 self-start border border-slate-200 rounded-tl-none"
                        )}>
                          <p className="leading-relaxed font-medium">{msg.text}</p>
                          <span className="text-[8px] mt-1 text-slate-400 text-right block font-bold">{msg.time}</span>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="bg-white border border-slate-200 text-slate-800 self-start rounded-2xl rounded-tl-none px-3 py-2 text-xs flex items-center gap-1 shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                      )}
                    </CardContent>
                    <div className="px-4 py-2 border-t border-slate-100 bg-white flex flex-wrap gap-1.5">
                      <button onClick={() => handleSendMessage("What is the occupancy of Wayne Foyer?")} className="text-[10px] bg-slate-100 hover:bg-slate-202 text-slate-650 px-2 py-1 rounded border border-slate-200/50 font-bold cursor-pointer">Occupancy?</button>
                      <button onClick={() => handleSendMessage("Book seat H-03.")} className="text-[10px] bg-slate-100 hover:bg-slate-202 text-slate-650 px-2 py-1 rounded border border-slate-200/50 font-bold cursor-pointer">Book seat H-03?</button>
                      <button onClick={() => handleSendMessage("Check support tickets status.")} className="text-[10px] bg-slate-100 hover:bg-slate-202 text-slate-650 px-2 py-1 rounded border border-slate-200/50 font-bold cursor-pointer">Ticket status?</button>
                    </div>
                    <div className="p-3 border-t border-slate-100 bg-white flex gap-2">
                      <input 
                        type="text" 
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(chatInput)}
                        placeholder="Ask AI support..."
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none font-semibold"
                      />
                      <button onClick={() => handleSendMessage(chatInput)} className={cn("p-2 rounded-xl text-white flex items-center justify-center cursor-pointer hover:opacity-90", activeColor.bg)}>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Card>
                </div>

                {/* Customer Bookings List & Heatmap */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-indigo-650" />
                        My Active Reservations
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        List of workstation desk and meeting room bookings registered under your profile.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                            <th className="py-3 px-6">Space Name</th>
                            <th className="py-3 px-4">Booking Type</th>
                            <th className="py-3 px-4">Duration</th>
                            <th className="py-3 px-6 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {mySeatBookings.map((b) => (
                            <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-6 font-bold text-slate-850">{b.seat_name || 'Desk Selection'} ({selectedBranch?.name || 'Austin'})</td>
                              <td className="py-3.5 px-4"><Badge className="bg-indigo-50 text-indigo-705 text-[9px] font-bold border border-indigo-150">Workstation Desk</Badge></td>
                              <td className="py-3.5 px-4 font-semibold text-slate-600">Active Booking</td>
                              <td className="py-3.5 px-6 text-right"><Badge className="bg-emerald-600 text-white text-[9px] font-bold">Active</Badge></td>
                            </tr>
                          ))}
                          {myRoomBookings.map((rb) => (
                            <tr key={rb.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-6 font-bold text-slate-850">{rb.room_name || 'Meeting Room'} ({selectedBranch?.name || 'Austin'})</td>
                              <td className="py-3.5 px-4"><Badge className="bg-purple-50 text-purple-705 text-[9px] font-bold border border-purple-150">Meeting Room</Badge></td>
                              <td className="py-3.5 px-4 font-semibold text-slate-600">Scheduled Space</td>
                              <td className="py-3.5 px-6 text-right"><Badge className="bg-emerald-600 text-white text-[9px] font-bold">Active</Badge></td>
                            </tr>
                          ))}
                          {mySeatBookings.length === 0 && myRoomBookings.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-slate-400 font-semibold">No active bookings found. Visit the Interactive Map to reserve spaces.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>

                  {/* Personal Heatmap */}
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-indigo-650" />
                        My Spatial Checked-in Days
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Your desk check-in history peaks across 24 weeks.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow flex flex-col justify-center">
                      <div className="overflow-x-auto pb-2">
                        <div className="flex gap-2 min-w-[200px] justify-center items-start">
                          <div className="flex flex-col justify-between text-[10px] text-slate-400 font-bold h-24 pt-1 pr-1 shrink-0">
                            <span>Sun</span>
                            <span>Tue</span>
                            <span>Thu</span>
                            <span>Sat</span>
                          </div>
                          <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
                            {heatmapGrid.map((row, rIdx) => 
                              row.map((cellVal, cIdx) => (
                                <div 
                                  key={`${rIdx}-${cIdx}`}
                                  className={cn(
                                    "w-[9px] h-[9px] rounded-[1px] transition-all duration-200",
                                    cellVal === 0 && "bg-slate-100 border border-slate-200/50",
                                    cellVal === 1 && "opacity-30",
                                    cellVal === 2 && "opacity-50",
                                    cellVal === 3 && "opacity-75",
                                    cellVal === 4 && "opacity-100"
                                  )}
                                  style={{ backgroundColor: cellVal > 0 ? accentHex : undefined }}
                                />
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {currentRole === 'finance_manager' && (
              <>
                {/* Finance View: MRR Projection forecasting Area Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            AI Revenue & Collection Forecast
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                            Projected Monthly Recurring Revenue (MRR) versus actual settled invoices.
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-150 text-[10px] font-bold">
                          Collections Target: 98%
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={collectionsForecastingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorMRRFin" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#059669" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px' }} />
                            <Area type="monotone" dataKey="MRR" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#colorMRRFin)" />
                            <Area type="monotone" dataKey="Collections" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" fillOpacity={0} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Finance Churn/Renewal gauge */}
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-indigo-650" />
                        Automated Churn Predictions
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Contract renewal forecasts and churn alarms.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4 overflow-y-auto max-h-[330px]">
                      {churnRenewalData.map((item, idx) => (
                        <div key={idx} className={cn("border rounded-xl p-3 space-y-2.5", item.badgeColor)}>
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-xs text-slate-800">{item.company}</span>
                            <span className={cn(
                              "text-[9px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded-full border",
                              item.probability >= 80 ? "bg-emerald-100 border-emerald-250 text-emerald-700" :
                              item.probability >= 50 ? "bg-amber-100 border-amber-250 text-amber-700" :
                              "bg-rose-100 border-rose-250 text-rose-700 animate-pulse"
                            )}>
                              {item.riskStatus}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-650">
                            <div className="flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                              <span>Due: {item.renewalDate}</span>
                            </div>
                            <span>Usage: {item.utilization}</span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Expected CRM Deposits Table */}
                <div className="grid grid-cols-1 gap-6">
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-500" />
                        Smart Billing Leads & Deposits
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Expected deposit inflows mapped from CRM pipeline proposals.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                            <th className="py-3 px-6">Opportunity / Name</th>
                            <th className="py-3 px-4">Expected Inflow</th>
                            <th className="py-3 px-4">AI Score / Probability</th>
                            <th className="py-3 px-4">Deposit Status</th>
                            <th className="py-3 px-6 text-right">Target Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {billingLeadsData.map((lead) => (
                            <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-6 font-bold text-slate-850">{lead.name}</td>
                              <td className="py-3.5 px-4 font-extrabold text-slate-800">{lead.deposit}</td>
                              <td className="py-3.5 px-4">
                                <Badge className="bg-indigo-50 text-indigo-705 font-bold">{lead.probability}</Badge>
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-600">{lead.status}</td>
                              <td className="py-3.5 px-6 text-right font-bold text-slate-700">{lead.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {(currentRole === 'super_admin' || currentRole === 'branch_manager') && (
              <>
                {/* Admin/Manager View: forecasting (full-width) & Churn renewal alarms */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Forecasting Chart - Spans full 3 columns since Chatbot is customer-only */}
                  <Card className="lg:col-span-3 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-indigo-650 animate-spin" style={{ animationDuration: '4s' }} />
                            AI Occupancy Forecasting
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                            12-month capacity projection with actual metrics versus 6-month predictive analysis.
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-150 text-[10px] font-bold">
                            Accuracy: 94.8%
                          </Badge>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-150 text-[10px] font-bold">
                            Peak: 92% in Oct
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-between">
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={aiForecastingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={accentHex} stopOpacity={0.25}/>
                                <stop offset="95%" stopColor={accentHex} stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={accentHex} stopOpacity={0.1}/>
                                <stop offset="95%" stopColor={accentHex} stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px' }} />
                            <Area type="monotone" dataKey="Actual" stroke={accentHex} strokeWidth={2.5} fillOpacity={1} fill="url(#colorActual)" />
                            <Area type="monotone" dataKey="Forecast" stroke={accentHex} strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorForecast)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold border-t border-slate-100 pt-4 mt-2">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentHex }} />
                          <span>Historical Actual Capacity</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-0.5 border-t-2 border-dashed" style={{ borderColor: accentHex }} />
                          <span>AI Predicted Capacity (6-Month Forecast)</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Lead scoring & renewal predictions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Smart Lead Scoring */}
                  <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-500" />
                        Smart CRM Lead Scoring
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Enterprise pipeline prioritized by AI conversion probability thresholds.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[500px] text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                            <th className="py-3 px-6">Prospect Name</th>
                            <th className="py-3 px-4">Est. Budget</th>
                            <th className="py-3 px-4 text-center">AI Score</th>
                            <th className="py-3 px-4">Conversion Status</th>
                            <th className="py-3 px-6">Match Factors Analysis</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {leadScoringData.map((lead) => (
                            <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-6 font-bold text-slate-850">{lead.name}</td>
                              <td className="py-3.5 px-4 font-extrabold text-slate-800">{lead.budget}</td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={cn(
                                  "font-extrabold text-xs px-2 py-0.5 rounded-full border",
                                  lead.score >= 85 ? "text-emerald-700 bg-emerald-50 border-emerald-150" :
                                  lead.score >= 60 ? "text-amber-700 bg-amber-50 border-amber-150" :
                                  "text-rose-700 bg-rose-50 border-rose-150"
                                )}>
                                  {lead.score}/100
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <Badge className={cn(
                                  "text-[10px] font-extrabold",
                                  lead.status === 'Hot' ? "bg-emerald-600 hover:bg-emerald-600 text-white" :
                                  lead.status === 'Warm' ? "bg-amber-500 hover:bg-amber-500 text-white" :
                                  "bg-rose-500 hover:bg-rose-500 text-white"
                                )}>
                                  {lead.status}
                                </Badge>
                              </td>
                              <td className="py-3.5 px-6 text-slate-500 leading-relaxed font-semibold">{lead.factors}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>

                  {/* Churn panels */}
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-indigo-650" />
                        Automated Churn Predictions
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Contract renewal forecasts and churn alarms.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4 overflow-y-auto max-h-[350px]">
                      {churnRenewalData.map((item, idx) => (
                        <div key={idx} className={cn("border rounded-xl p-3 space-y-2.5", item.badgeColor)}>
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-xs text-slate-800">{item.company}</span>
                            <span className={cn(
                              "text-[9px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded-full border",
                              item.probability >= 80 ? "bg-emerald-100 border-emerald-250 text-emerald-700" :
                              item.probability >= 50 ? "bg-amber-100 border-amber-250 text-amber-700" :
                              "bg-rose-100 border-rose-250 text-rose-700 animate-pulse"
                            )}>
                              {item.riskStatus}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                            <div className="flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                              <span>Due: {item.renewalDate}</span>
                            </div>
                            <span>Space Usage: {item.utilization}</span>
                          </div>
                          <div className="text-[10px] leading-relaxed border-t border-slate-200/50 pt-2 font-medium text-slate-705">
                            <strong className="font-extrabold text-slate-800">Strategy:</strong> {item.recommendation}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Heatmap & staff productivity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Aggregate Checked-in Heatmap */}
                  <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-indigo-650" />
                            Member Attendance Heatmap
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                            Aggregate check-in density checks tracking peak utilization across 24 weeks.
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold bg-slate-50 border border-slate-200 rounded-md px-2 py-0.5">
                          <span>Less</span>
                          <span className="w-2.5 h-2.5 rounded bg-slate-100 border border-slate-200" />
                          <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: accentLight }} />
                          <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: accentMed }} />
                          <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: accentHex }} />
                          <span>More</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-center">
                      <div className="overflow-x-auto pb-2">
                        <div className="flex gap-2 min-w-[560px] justify-center items-start">
                          <div className="flex flex-col justify-between text-[10px] text-slate-400 font-bold h-24 pt-1 pr-1 shrink-0">
                            <span>Sun</span>
                            <span>Tue</span>
                            <span>Thu</span>
                            <span>Sat</span>
                          </div>
                          <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
                            {heatmapGrid.map((row, rIdx) => 
                              row.map((cellVal, cIdx) => (
                                <div 
                                  key={`${rIdx}-${cIdx}`}
                                  className={cn(
                                    "w-[11px] h-[11px] rounded-[2px] transition-all duration-200 hover:scale-110",
                                    cellVal === 0 && "bg-slate-100 border border-slate-200/50",
                                    cellVal === 1 && "opacity-30",
                                    cellVal === 2 && "opacity-50",
                                    cellVal === 3 && "opacity-75",
                                    cellVal === 4 && "opacity-100"
                                  )}
                                  style={{ backgroundColor: cellVal > 0 ? accentHex : undefined }}
                                />
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Team Productivity Scorecard */}
                  <Card className="bg-white border-slate-200 shadow-sm flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100">
                      <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        Employee Productivity Analytics
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                        Operations ticket metrics and task completion speeds.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">
                            <th className="py-2.5 px-4">Operator</th>
                            <th className="py-2.5 px-2 text-center">Resolved</th>
                            <th className="py-2.5 px-2 text-center">Avg. Speed</th>
                            <th className="py-2.5 px-4 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {productivityMetrics.map((p, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3 px-4 font-bold text-slate-800">{p.name}</td>
                              <td className="py-3 px-2 text-center font-extrabold text-indigo-650">{p.resolvedCount}</td>
                              <td className="py-3 px-2 text-center font-semibold text-slate-605">{p.avgTime}</td>
                              <td className="py-3 px-4 text-right font-extrabold text-[10px]">
                                <span className={cn(
                                  p.status === 'Peak Performer' && "text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-150",
                                  p.status === 'AI Autopilot' && "text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-150 animate-pulse",
                                  p.status === 'On Track' && "text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200"
                                )}>
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

          </div>
        )}

      </main>
    </div>
  );
}
