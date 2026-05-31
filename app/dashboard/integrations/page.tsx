'use client';

import React, { useState } from 'react';
import Header from '@/components/dashboard/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Network, Settings, Globe, RefreshCw, 
  ToggleLeft, ToggleRight, CheckCircle2, AlertTriangle, 
  HelpCircle, Sliders, ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useCoworkingStore } from '@/store/coworkingStore';

// Mock Connected Integrations
const initialIntegrations = [
  { id: 'int1', name: 'Salto RFID Smart Locks', desc: 'Sync RFID card access logs with interactive floor map seat check-ins.', status: 'Connected', iconColor: 'indigo' },
  { id: 'int2', name: 'Slack Operations Sync', desc: 'Ping facility channels when visitors arrive or tickets are logged.', status: 'Connected', iconColor: 'emerald' },
  { id: 'int3', name: 'Stripe Subscription Engine', desc: 'Process automated invoices and handle recurring monthly plan drafts.', status: 'Connected', iconColor: 'purple' },
  { id: 'int4', name: 'Google Calendar API', desc: 'Sync conference boardroom reservations with staff calendars.', status: 'Disconnected', iconColor: 'rose' },
];

export default function IntegrationsPage() {
  const { currentRole } = useCoworkingStore();
  const [integrations, setIntegrations] = useState(initialIntegrations);
  const [activeTab, setActiveTab] = useState<'integrations' | 'cms'>('integrations');

  // Website CMS State
  const [mrrHeroText, setMrrHeroText] = useState('Pristine Light Architectural Spaces Designed For Hacking');
  const [mrrBasePrice, setMrrBasePrice] = useState(250);
  const [mrrSuitePrice, setMrrSuitePrice] = useState(950);
  const [showPromoBadge, setShowPromoBadge] = useState(true);

  // Toggle integration state
  const handleToggleIntegration = (id: string) => {
    setIntegrations(prev => prev.map(int => {
      if (int.id === id) {
        const newStatus = int.status === 'Connected' ? 'Disconnected' : 'Connected';
        toast.info(`${int.name} is now ${newStatus.toUpperCase()}`);
        return { ...int, status: newStatus };
      }
      return int;
    }));
  };

  // Save Website CMS Settings
  const handleSaveCMS = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Website CMS content updated! Pricing plans synced to Stripe engine.');
  };

  if (currentRole === 'branch_manager' || currentRole === 'finance_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="CMS & Integrations" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role does not possess privileges to modify global CRM integrations or Website CMS configurations.
          </p>
          <a href="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4.5 rounded-lg flex items-center gap-1.5 mt-5 shadow-md shadow-indigo-600/10 cursor-pointer">
            Return to Operations Dashboard
          </a>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Website CMS & Integrations Layer" />

      {/* Navigation Switcher */}
      <div className="px-6 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Network className="w-4 h-4 text-indigo-650" />
          <span className="font-semibold text-slate-700">Central Integrations & Marketing Panel</span>
        </div>

        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('integrations')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'integrations' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Integrations Layer
          </button>
          <button
            onClick={() => setActiveTab('cms')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'cms' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Website CMS
          </button>
        </div>
      </div>

      <main className="flex-grow flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'integrations' && (
            <motion.div
              key="integrations"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {integrations.map(int => (
                <Card key={int.id} className="bg-white border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
                  <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50 p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs">{int.name}</h4>
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5 block">API Webhook connector</span>
                      </div>
                      <Badge className={
                        int.status === 'Connected' 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 text-[8px] font-bold' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200 text-[8px] font-bold'
                      }>
                        {int.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 flex-grow text-xs text-slate-550 leading-relaxed font-medium">
                    {int.desc}
                  </CardContent>
                  <CardFooter className="py-2.5 bg-slate-50/50 border-t border-slate-100 px-4 flex justify-between items-center shrink-0">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Toggle Status</span>
                    <button
                      onClick={() => handleToggleIntegration(int.id)}
                      className="text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                    >
                      {int.status === 'Connected' ? (
                        <ToggleRight className="w-9 h-9 text-indigo-650" />
                      ) : (
                        <ToggleLeft className="w-9 h-9 text-slate-300" />
                      )}
                    </button>
                  </CardFooter>
                </Card>
              ))}

              <Card className="bg-slate-50 border-dashed border-2 border-slate-300 shadow-sm p-6 flex flex-col justify-center items-center text-center space-y-3 lg:col-span-2 select-none h-44 mt-2">
                <Network className="w-8 h-8 text-slate-400 animate-pulse" />
                <div>
                  <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Need Custom Webhook Connectors?</h4>
                  <p className="text-[11px] text-slate-500 max-w-md mt-1 leading-relaxed">
                    Deploy secure JSON webhooks linking RFID lockers, automated key fobs, and custom printer yield counters to the ERP Command store dynamically.
                  </p>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'cms' && (
            <motion.div
              key="cms"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* CMS Settings Form */}
              <Card className="bg-white border-slate-200 shadow-sm">
                <CardHeader className="pb-4 border-b border-slate-100">
                  <CardTitle className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-indigo-600" />
                    Website Landing & Pricing plan CMS
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Edit pricing structure and landing pages of your member-facing landing website.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <form onSubmit={handleSaveCMS} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Public Hero Banner Text</label>
                      <Input
                        value={mrrHeroText}
                        onChange={(e) => setMrrHeroText(e.target.value)}
                        className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Hot Desk Monthly Plan ($)</label>
                        <Input
                          type="number"
                          value={mrrBasePrice}
                          onChange={(e) => setMrrBasePrice(parseInt(e.target.value) || 0)}
                          className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Private Suite Cabin Monthly ($)</label>
                        <Input
                          type="number"
                          value={mrrSuitePrice}
                          onChange={(e) => setMrrSuitePrice(parseInt(e.target.value) || 0)}
                          className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center py-2 border-t border-slate-100">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Display "Hackathon Promo Offer" Banner</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Toggle 20% discount badge visibility globally</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowPromoBadge(prev => !prev);
                          toast.info(`Promo offer is now ${!showPromoBadge ? 'VISIBLE' : 'HIDDEN'}`);
                        }}
                        className="cursor-pointer transition-colors"
                      >
                        {showPromoBadge ? (
                          <ToggleRight className="w-9 h-9 text-indigo-650" />
                        ) : (
                          <ToggleLeft className="w-9 h-9 text-slate-350" />
                        )}
                      </button>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-705 text-white font-bold h-10 text-xs flex items-center justify-center gap-1.5 rounded-lg cursor-pointer"
                    >
                      Save CMS Configuration & Sync Stripe <Globe className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Public Marketing Landing Page Mock Preview */}
              <Card className="bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50 flex flex-row justify-between items-center">
                  <CardTitle className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
                    Realtime Public Marketing Site Mock Preview
                  </CardTitle>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </CardHeader>
                <CardContent className="p-6 flex-grow flex flex-col justify-between">
                  <div className="border border-slate-200 rounded-xl p-5 space-y-4 bg-slate-55/30 text-center select-none shadow-sm relative overflow-hidden bg-slate-50">
                    
                    {/* Decorative header grid */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />

                    <div className="space-y-1.5">
                      <Badge className="bg-indigo-100 text-indigo-650 border border-indigo-200 text-[8px] font-bold uppercase tracking-wider py-0.5">
                        WorkSphere Member Public Site
                      </Badge>
                      <h3 className="font-extrabold text-slate-900 text-sm leading-snug px-3">
                        {mrrHeroText || 'Architectural Spaces Designed for Hacking'}
                      </h3>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Austin • Silicon Valley • NYC • Hyderabad • London • Tokyo • Berlin • Singapore • Bangalore
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-3 text-left">
                      <div className="border border-slate-200 p-3 rounded-lg bg-white space-y-1 shadow-sm">
                        <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Hot Desk Plan</span>
                        <h4 className="font-black text-slate-800 text-sm">${mrrBasePrice} <span className="text-[9px] font-normal text-slate-400">/mo</span></h4>
                        {showPromoBadge && (
                          <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[7px] font-bold uppercase py-0 px-1 mt-0.5">
                            Promo Active
                          </Badge>
                        )}
                      </div>

                      <div className="border border-slate-200 p-3 rounded-lg bg-white space-y-1 shadow-sm">
                        <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Private Suite</span>
                        <h4 className="font-black text-slate-800 text-sm">${mrrSuitePrice} <span className="text-[9px] font-normal text-slate-400">/mo</span></h4>
                        {showPromoBadge && (
                          <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[7px] font-bold uppercase py-0 px-1 mt-0.5">
                            Promo Active
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start gap-2.5 text-[10px] text-slate-500 font-medium select-none shrink-0 mt-4">
                    <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <p>
                      Changes made in the website CMS controller are instantly pushed to the Stripe subscription pricing catalogs and cached in real time inside our Next.js static layouts.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
