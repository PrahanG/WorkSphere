'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Layers, Map, Building2, Receipt, Wrench, 
  ArrowRight, Globe, Users, TrendingUp, Sparkles, CheckCircle2, ShieldCheck,
  Shield, User, Landmark, Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useCoworkingStore } from '@/store/coworkingStore';

export default function LandingPage() {
  const router = useRouter();
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const { switchRole } = useCoworkingStore();

  const handleRoleDemoBypass = (role: 'super_admin' | 'branch_manager' | 'finance_manager' | 'customer') => {
    setIsDemoLoading(true);
    const roleName = 
      role === 'super_admin' ? 'Super Admin' : 
      role === 'branch_manager' ? 'Floor Manager' : 
      role === 'finance_manager' ? 'Finance Manager' : 'Workspace Customer';
      
    toast.info(`Configuring high-fidelity ${roleName} space...`, { duration: 1000 });
    setTimeout(() => {
      setIsDemoLoading(false);
      switchRole(role);
      toast.success(`Signed in as ${roleName} (Demo Mode)`);
      router.push('/dashboard');
    }, 800);
  };

  const [activeFeature, setActiveFeature] = useState<number>(0);

  const stats = [
    { label: 'Global Branches', value: '9', sub: 'Austin, London, Tokyo, Berlin...' },
    { label: 'Smart Floors', value: '23', sub: 'Interactive Vector Layouts' },
    { label: 'Managed Seats', value: '1,200+', sub: 'Hotdesks & Corporate Suites' }
  ];

  const highlights = [
    { 
      title: 'Realtime Floor Maps', 
      desc: 'Dynamic vector SVG plans with real-time seat occupancy check-ins, smart locks integration, and booking states.',
      icon: Map,
      color: 'text-indigo-650 bg-indigo-50 border-indigo-100'
    },
    { 
      title: 'Multi-Tenant ERP', 
      desc: 'Seamlessly partition organizational settings, switch workspaces instantly, and customize tenant brand accent styles.',
      icon: Building2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100'
    },
    { 
      title: 'Subscription Billing', 
      desc: 'Automated pending invoices generation, MRR tracking, contract renewals reminders, and Stripe subscription syncs.',
      icon: Receipt,
      color: 'text-purple-650 bg-purple-50 border-purple-100'
    },
    { 
      title: 'Smart Operations', 
      desc: 'Centralized staff shift rosters, facilities maintenance task checklists, operations chat feeds, and AC ticket Kanbans.',
      icon: Wrench,
      color: 'text-amber-600 bg-amber-50 border-amber-100'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 relative overflow-x-hidden">
      
      {/* Crisp CAD Blueprint Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.35] pointer-events-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="landingGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#cbd5e1" strokeWidth="0.8" />
              <circle cx="40" cy="40" r="1.2" fill="#94a3b8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#landingGrid)" />
        </svg>
      </div>

      {/* Decorative architectural blueprint templates in corners */}
      <div className="absolute top-24 -left-16 opacity-5 pointer-events-none -z-10 hidden lg:block">
        <svg width="400" height="400" viewBox="0 0 100 100" fill="none" stroke="#0f172a" strokeWidth="0.08">
          <rect x="10" y="10" width="80" height="80" />
          <circle cx="50" cy="50" r="35" />
          <line x1="10" y1="10" x2="90" y2="90" />
          <line x1="90" y1="10" x2="10" y2="90" />
        </svg>
      </div>

      <div className="absolute bottom-24 -right-16 opacity-5 pointer-events-none -z-10 hidden lg:block">
        <svg width="400" height="400" viewBox="0 0 100 100" fill="none" stroke="#0f172a" strokeWidth="0.08">
          <circle cx="50" cy="50" r="42" />
          <rect x="20" y="20" width="60" height="60" />
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="0" y1="50" x2="100" y2="50" />
        </svg>
      </div>

      {/* 1. Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 h-18 flex items-center justify-between border-b border-slate-200 bg-white/70 backdrop-blur-md sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-8.5 h-8.5 rounded-lg bg-indigo-650 flex items-center justify-center shadow-md shadow-indigo-600/10 text-white font-bold shrink-0">
            <Layers className="w-4.5 h-4.5 text-indigo-100" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-900">WorkSphere</span>
        </div>
        
        <Link href="/login" className="bg-indigo-600 hover:bg-indigo-705 text-white font-bold h-9 px-4.5 text-xs flex items-center justify-center gap-1.5 rounded-lg transition-all shadow-md shadow-indigo-600/10 hover:scale-[1.01] active:scale-[0.99] cursor-pointer">
          Launch Command Center <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* 2. Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 lg:pt-24 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-750 font-bold text-[10px] uppercase tracking-wider select-none">
            <Sparkles className="w-3.5 h-3.5" /> Next-Generation Coworking ERP
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight">
            The Operating System for <span className="text-indigo-650 bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">Modern Coworking</span> Spaces
          </h1>
          
          <p className="text-sm sm:text-base text-slate-550 leading-relaxed max-w-xl font-medium">
            A comprehensive, Revit-grade ERP and CRM command hub. Synchronize interactive CAD blueprints, automated recurring billing, operations chat, and RFID smart lock security logs inside a unified design.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-2">
            <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-11 px-6 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-indigo-600/15 hover:scale-[1.01] active:scale-[0.99] cursor-pointer">
              Enter Demo Space <ArrowRight className="w-4.5 h-4.5" />
            </Link>
            <a href="#story" className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold h-11 px-6 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer">
              Our Startup Story
            </a>
          </div>
        </div>

        {/* 3. Simulated Interactive Dashboard Mockup Preview */}
        <div className="lg:col-span-6 relative">
          <div className="w-full aspect-[4/3] bg-white border border-slate-250 rounded-2xl p-4 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            {/* Header border */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 select-none shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-slate-400 font-bold ml-2">WorkSphere ERP v0.10.4 (Austin Lobby f1)</span>
              </div>
              <Badge className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[8px] uppercase">
                Demo active
              </Badge>
            </div>

            {/* Vector Blueprint Simulation inside Dashboard preview */}
            <div className="flex-1 my-3 bg-slate-50 border border-slate-200 rounded-xl p-3 relative flex items-center justify-center overflow-hidden">
              <svg viewBox="0 0 400 240" className="w-full h-full opacity-90 select-none">
                <rect width="100%" height="100%" fill="none" stroke="#e2e8f0" strokeDasharray="3,3" />
                
                {/* Structural Walls */}
                <rect x="20" y="20" width="360" height="200" fill="none" stroke="#1e293b" strokeWidth="2.5" />
                <line x1="140" y1="20" x2="140" y2="220" stroke="#1e293b" strokeWidth="2" />
                
                {/* Huddle Boardroom */}
                <rect x="30" y="30" width="100" height="100" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
                <text x="80" y="45" className="font-sans font-extrabold text-[8px] fill-slate-400 text-center uppercase tracking-wide" textAnchor="middle">Huddle Room</text>
                <circle cx="80" cy="80" r="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />

                {/* Desks Area */}
                <rect x="160" y="30" width="210" height="180" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
                <text x="265" y="45" className="font-sans font-extrabold text-[8px] fill-slate-400 text-center uppercase tracking-wide" textAnchor="middle">Hacker Desks Area</text>
                
                {/* Desks grid */}
                {Array.from({ length: 6 }, (_, i) => {
                  const x = 180 + (i % 3) * 65;
                  const y = 75 + Math.floor(i / 3) * 60;
                  const active = i === 1 || i === 4;
                  return (
                    <g key={i} className="cursor-pointer">
                      <rect x={x} y={y} width="40" height="30" rx="3" fill={active ? '#ffe4e6' : '#e2fbf4'} stroke={active ? '#fb7185' : '#059669'} strokeWidth="1" />
                      <text x={x+20} y={y+18} className="font-sans font-bold text-[7px] fill-slate-700 text-center" textAnchor="middle">{active ? 'OS-02' : 'OS-01'}</text>
                    </g>
                  );
                })}
              </svg>
              
              {/* Overlapping Glassmorphic Stats Widget */}
              <div className="absolute bottom-4 right-4 bg-white/70 backdrop-blur-md border border-slate-200 rounded-xl p-3.5 shadow-lg max-w-[170px] select-none">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-650 shrink-0" />
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Active Revenue</span>
                </div>
                <h4 className="text-lg font-black text-slate-900 mt-1">$14,580/mo</h4>
                <div className="w-full bg-slate-100 rounded-full h-1 mt-2.5">
                  <div className="bg-indigo-600 h-1 rounded-full" style={{ width: '74%' }} />
                </div>
              </div>
            </div>

            {/* Bottom Actions Mock */}
            <div className="flex items-center justify-between text-[10px] text-slate-405 shrink-0 pt-2 border-t border-slate-100 select-none">
              <span className="flex items-center gap-1 text-indigo-650 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                <ShieldCheck className="w-3.5 h-3.5" /> Salto RFID smart gateway connected
              </span>
              <span>May 25, 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Stats Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="bg-white border border-slate-200 shadow-xl rounded-2xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-150 py-6 select-none">
          {stats.map((stat, i) => (
            <div key={i} className="p-6 text-center space-y-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">{stat.label}</span>
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</h2>
              <span className="text-[11px] text-slate-500 font-semibold block">{stat.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Feature Highlights */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-3">
          <Badge className="bg-indigo-50 border border-indigo-100 text-indigo-750 font-bold text-[9px] uppercase tracking-widest px-2.5 py-0.5">
            Key Architecture Modules
          </Badge>
          <h2 className="text-3xl font-black tracking-tight text-slate-900">
            Engineered Spec-by-Spec for Modern Operators
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-semibold max-w-xl mx-auto leading-relaxed">
            Consolidating space coordination, organizational multi-tenancy, billing pipelines, and internal chat networks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <Card key={i} className="bg-white border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
                <CardHeader className="p-5 border-b border-slate-100 bg-slate-50/50">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${feat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-xs font-black text-slate-900 uppercase tracking-wider mt-4">
                    {feat.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 text-xs text-slate-500 font-semibold leading-relaxed">
                  {feat.desc}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 6. Startup Story Section */}
      <section id="story" className="relative z-10 bg-white border-y border-slate-250 py-20 select-none">
        <div className="max-w-4xl mx-auto px-6 space-y-10 text-left">
          <div className="space-y-3">
            <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block">Our Startup Story</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Excel Sheets, Broken Smart Locks, and the Spark behind WorkSphere
            </h2>
          </div>

          <div className="space-y-6 text-sm text-slate-600 leading-relaxed font-medium">
            <p>
              In early 2024, our founding team set out to manage a single co-working floor. We thought it would be simple. Instead, we spent our days trapped in a nightmare of fragmented software. We had one spreadsheet for active hotdesks, a separate SaaS app for visitor registrations, another billing dashboard for corporate accounts, and an entirely separate local software server just to map smart lock access keys.
            </p>
            <p>
              When a prominent startup client complained that their smart lock key wasn't syncing, their Wi-Fi profile wasn't provisioned, and their invoice double-charged their workspace seats—all on the same afternoon—we knew something had to change. 
            </p>
            <p>
              We realized that co-working spaces aren't just offices; they are complex physical ecosystems. They need a single source of truth. We sat down, opened a Revit architectural canvas, and decided to build the **operating system** we always wanted: a platform where spatial vectors, RFID locks, Stripe billings, and facilities maintenance chat rooms synchronize in real time. We built **WorkSphere**.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-8 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 font-bold text-slate-700">
              AM
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-xs">Alex Mercer</h4>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase mt-0.5 block">Co-Founder & CEO, WorkSphere</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call To Action Footer Banner */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center select-none">
        <div className="bg-indigo-950 border border-indigo-900 text-white rounded-3xl p-10 sm:p-16 space-y-6 relative overflow-hidden shadow-2xl">
          
          {/* Decorative mesh vector in background */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="url(#landingGrid)" />
            </svg>
          </div>

          <Badge className="bg-indigo-900 text-indigo-100 border border-indigo-850 text-[9px] font-bold uppercase tracking-widest px-3 py-1">
            Fast Track Experience
          </Badge>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Ready to Experience the WorkSphere Command Center?
          </h2>
          
          <p className="text-xs sm:text-sm text-indigo-200 max-w-xl mx-auto leading-relaxed font-semibold">
            Bypass standard authentication instantly. Select a role profile below to launch the dashboard and experience customized tools and security privileges.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6 max-w-6xl mx-auto text-left">
            <button
              onClick={() => handleRoleDemoBypass('super_admin')}
              disabled={isDemoLoading}
              className="bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-white font-bold rounded-2xl p-5 cursor-pointer transition-all flex flex-col gap-4 hover:scale-[1.02] active:scale-[0.98] h-full shadow-lg group select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-indigo-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Shield className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-wide">Super Admin Console</span>
                <span className="text-[10px] font-medium text-indigo-200 mt-1 leading-relaxed font-sans">
                  Manage all organizations, switch tenants, coordinate cross-branch metrics, and configure system properties.
                </span>
              </div>
            </button>

            <button
              onClick={() => handleRoleDemoBypass('branch_manager')}
              disabled={isDemoLoading}
              className="bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-white font-bold rounded-2xl p-5 cursor-pointer transition-all flex flex-col gap-4 hover:scale-[1.02] active:scale-[0.98] h-full shadow-lg group select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-emerald-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <User className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-wide">Floor Manager Desk</span>
                <span className="text-[10px] font-medium text-indigo-200 mt-1 leading-relaxed font-sans">
                  Manage layout blueprints. Place/delete desks, edit meeting rooms, check in lobby visitors, and track operations.
                </span>
              </div>
            </button>

            <button
              onClick={() => handleRoleDemoBypass('finance_manager')}
              disabled={isDemoLoading}
              className="bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-white font-bold rounded-2xl p-5 cursor-pointer transition-all flex flex-col gap-4 hover:scale-[1.02] active:scale-[0.98] h-full shadow-lg group select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-amber-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Landmark className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-wide">Finance Manager Office</span>
                <span className="text-[10px] font-medium text-indigo-200 mt-1 leading-relaxed font-sans">
                  Review automated billings, draft invoices, coordinate revenue charts, and export branch-segmented MRR metrics.
                </span>
              </div>
            </button>

            <button
              onClick={() => handleRoleDemoBypass('customer')}
              disabled={isDemoLoading}
              className="bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/30 text-white font-bold rounded-2xl p-5 cursor-pointer transition-all flex flex-col gap-4 hover:scale-[1.02] active:scale-[0.98] h-full shadow-lg group select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-indigo-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-wide">Workspace Customer</span>
                <span className="text-[10px] font-medium text-indigo-200 mt-1 leading-relaxed font-sans">
                  Book hotdesks and dedicated desks, select active branch/floor layouts, chat with the AI Support Bot, and create facility tickets.
                </span>
              </div>
            </button>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-center items-center gap-3">
            <span className="text-indigo-300 text-xs font-semibold">Or access standard credentials sign in portal</span>
            <Link href="/login" className="bg-white hover:bg-indigo-50 text-indigo-950 font-black h-9 px-4.5 text-xs flex items-center justify-center gap-1.5 rounded-lg transition-all shadow-xl hover:scale-[1.01] active:scale-[0.99] cursor-pointer">
              Credentials Login <ArrowRight className="w-4 h-4 text-indigo-950" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 py-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-6.5 h-6.5 rounded-md bg-indigo-650 flex items-center justify-center text-white font-bold shrink-0">
            <Layers className="w-3.5 h-3.5 text-indigo-100" />
          </div>
          <span className="font-extrabold text-sm text-slate-800 tracking-tight">WorkSphere</span>
        </div>
        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">
          PRISTINE LIGHT ARCHITECTURAL CAD SYSTEM • 2026
        </p>
      </footer>

    </div>
  );
}
