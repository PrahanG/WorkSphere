'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layers, Mail, Lock, ShieldCheck, ArrowRight, Loader2, Shield, User, Landmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useCoworkingStore } from '@/store/coworkingStore';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const { switchRole } = useCoworkingStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    // Simulate auth check
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Successfully authenticated.');
      router.push('/dashboard');
    }, 1200);
  };

  const handleRoleDemoBypass = (role: 'super_admin' | 'branch_manager' | 'finance_manager') => {
    setIsDemoLoading(true);
    const roleName = role === 'super_admin' ? 'Super Admin' : role === 'branch_manager' ? 'Branch Manager' : 'Finance Manager';
    toast.info(`Configuring high-fidelity ${roleName} space...`, { duration: 1000 });
    setTimeout(() => {
      setIsDemoLoading(false);
      switchRole(role);
      toast.success(`Signed in as ${roleName} (Demo Mode)`);
      router.push('/dashboard');
    }, 800);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-50 px-4 overflow-hidden select-none">
      {/* Crisp Architectural Grid Pattern Background */}
      <div className="absolute inset-0 opacity-[0.4] pointer-events-none -z-10">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.8" />
              <circle cx="40" cy="40" r="1" fill="#cbd5e1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Decorative architectural layout mockups in background corners */}
      <div className="absolute -top-12 -left-12 opacity-5 pointer-events-none -z-10 hidden md:block">
        <svg width="350" height="350" viewBox="0 0 100 100" fill="none" stroke="#0f172a" strokeWidth="0.1">
          <rect x="10" y="10" width="80" height="80" />
          <circle cx="50" cy="50" r="30" />
          <line x1="10" y1="10" x2="90" y2="90" />
          <line x1="90" y1="10" x2="10" y2="90" />
        </svg>
      </div>
      <div className="absolute -bottom-12 -right-12 opacity-5 pointer-events-none -z-10 hidden md:block">
        <svg width="350" height="350" viewBox="0 0 100 100" fill="none" stroke="#0f172a" strokeWidth="0.1">
          <circle cx="50" cy="50" r="40" />
          <rect x="25" y="25" width="50" height="50" />
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="0" y1="50" x2="100" y2="50" />
        </svg>
      </div>

      <div className="w-full max-w-md relative z-10 py-8">
        {/* Logo Branding */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-11 h-11 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/15 text-white font-bold mb-3.5">
            <Layers className="w-5.5 h-5.5 text-indigo-100" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            WorkSphere
          </h2>
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-1">
            CRM + ERP Multi-Center Command
          </p>
        </div>

        {/* Login Card */}
        <Card className="bg-white border-slate-200 shadow-xl shadow-slate-100 rounded-2xl overflow-hidden">
          <CardHeader className="pb-4 border-b border-slate-100">
            <CardTitle className="text-lg font-extrabold text-slate-900">Welcome Back</CardTitle>
            <CardDescription className="text-slate-500 text-xs mt-1 font-medium">
              Sign in to manage branches, occupancy, visitor logs, and invoices.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="email"
                    placeholder="manager@cowork.space"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 focus:bg-white text-slate-800 text-xs h-10 pl-10 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Password</label>
                  <a href="#" className="text-xs text-indigo-650 hover:text-indigo-750 font-bold">Forgot?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 focus:bg-white text-slate-800 text-xs h-10 pl-10 rounded-lg"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading || isDemoLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-lg h-10 cursor-pointer shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 text-xs"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-100" />
              <span className="flex-shrink mx-4 text-slate-400 text-[9px] uppercase font-bold tracking-widest">
                Fast Track Judging Profiles
              </span>
              <div className="flex-grow border-t border-slate-100" />
            </div>

            {/* Judging Demo Profile Switchers with pristine Light Architectural matching theme */}
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => handleRoleDemoBypass('super_admin')}
                disabled={isDemoLoading || isLoading}
                className="w-full bg-indigo-50/30 hover:bg-indigo-50 border border-indigo-100 text-indigo-950 font-bold rounded-xl h-12 cursor-pointer transition-all flex items-center justify-start px-4 gap-3 text-left hover:scale-[1.01] active:scale-[0.99]"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/15">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-indigo-950">Enter as Super Admin</span>
                  <span className="text-[9px] font-medium text-indigo-500/80">Manage all organizations, switch tenants & command metrics</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleDemoBypass('branch_manager')}
                disabled={isDemoLoading || isLoading}
                className="w-full bg-emerald-50/30 hover:bg-emerald-50 border border-emerald-100 text-emerald-950 font-bold rounded-xl h-12 cursor-pointer transition-all flex items-center justify-start px-4 gap-3 text-left hover:scale-[1.01] active:scale-[0.99]"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-600/15">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-emerald-950">Enter as Branch Manager</span>
                  <span className="text-[9px] font-medium text-emerald-655/80">Interact with floor maps, register visitors & AC tickets</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleDemoBypass('finance_manager')}
                disabled={isDemoLoading || isLoading}
                className="w-full bg-amber-50/30 hover:bg-amber-50 border border-amber-100 text-amber-950 font-bold rounded-xl h-12 cursor-pointer transition-all flex items-center justify-start px-4 gap-3 text-left hover:scale-[1.01] active:scale-[0.99]"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-600/15">
                  <Landmark className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-amber-950">Enter as Finance Manager</span>
                  <span className="text-[9px] font-medium text-amber-700/80">Review automated billing, MRR analytics & settled collections</span>
                </div>
              </button>
            </div>
          </CardContent>
          <CardFooter className="py-3 bg-slate-50 border-t border-slate-100 justify-center">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
              PRISTINE LIGHT ARCHITECTURAL CAD MVP
            </span>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
