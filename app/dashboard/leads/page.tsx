'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/dashboard/Header';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, FileText, UserPlus, CheckCircle2, 
  ArrowRight, Search, Plus, Trash2, Send, Download, HelpCircle, ClipboardCheck, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useCoworkingStore } from '@/store/coworkingStore';

// Mock Lead Pipeline Data
const initialLeads = [
  { id: 'l1', branch_id: 'b1', company: 'Solaria Labs', contact: 'Amara Varma', value: 1200, stage: 'new', email: 'amara@solaria.io', phone: '+91 98450 12345' },
  { id: 'l2', branch_id: 'b2', company: 'Nova Retail Corp', contact: 'Devon Carter', value: 2400, stage: 'contacted', email: 'dcarter@nova.com', phone: '+1 415 555 9012' },
  { id: 'l3', branch_id: 'b1', company: 'Hyperion Bio Tech', contact: 'Dr. Helen Cho', value: 4500, stage: 'proposal', email: 'cho@hyperion.bio', phone: '+81 3 5555 1289' },
  { id: 'l4', branch_id: 'b3', company: 'Apex Ventures', contact: 'Rajesh Koothra', value: 950, stage: 'proposal', email: 'rajesh@apex.vc', phone: '+91 80 5555 9001' },
  { id: 'l5', branch_id: 'b1', company: 'Chronos Logistics', contact: 'Marcus Aurel', value: 1800, stage: 'onboarding', email: 'marcus@chronos.io', phone: '+44 20 7555 9089' },
];

// Mock Onboarding Tasks
const initialOnboardingTasks = [
  { id: 'o1', leadId: 'l5', company: 'Chronos Logistics', task: 'Issue Salto RFID Smart Lock Key', completed: true },
  { id: 'o2', leadId: 'l5', company: 'Chronos Logistics', task: 'Provision Wi-Fi Enterprise Profile', completed: true },
  { id: 'o3', leadId: 'l5', company: 'Chronos Logistics', task: 'Set up Stripe billing subscription draft', completed: false },
  { id: 'o4', leadId: 'l5', company: 'Chronos Logistics', task: 'Deliver Welcome Onboarding Pack', completed: false },
];

export default function LeadsPage() {
  const { currentRole, selectedBranchId } = useCoworkingStore();
  const [leads, setLeads] = useState<any[]>([]);
  const [onboardingTasks, setOnboardingTasks] = useState(initialOnboardingTasks);
  const [loading, setLoading] = useState(true);
  
  // Pipeline filter state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Proposal Generator state
  const [propCompany, setPropCompany] = useState('');
  const [propSeats, setPropSeats] = useState(5);
  const [propRate, setPropRate] = useState(300);
  const [propProduct, setPropProduct] = useState('hotdesk');
  const [activeTab, setActiveTab] = useState<'leads' | 'proposal' | 'onboarding'>('leads');

  useEffect(() => {
    async function loadLeads() {
      if (isSupabaseConfigured) {
        try {
          const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
          if (error) throw error;
          
          if (data && data.length > 0) {
            // Map database fields to UI keys
            const mappedLeads = data.map(l => ({
              id: l.id,
              branch_id: l.notes && l.notes.includes('Branch ID: ') ? l.notes.split('Branch ID: ')[1].split(',')[0].trim() : 'b1',
              company: l.company_name,
              contact: l.contact_person,
              value: l.notes && l.notes.includes('Calculated Value: $') ? parseFloat(l.notes.split('$')[1]) : 1500,
              stage: l.status || 'new',
              email: l.email,
              phone: l.phone || ''
            }));
            setLeads(mappedLeads);
          } else {
            setLeads(initialLeads);
          }
        } catch (err) {
          console.error('Failed to load Supabase leads:', err);
          setLeads(initialLeads);
        }
      } else {
        setLeads(initialLeads);
      }
      setLoading(false);
    }
    loadLeads();
  }, []);

  if (currentRole === 'finance_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="Lead Pipeline & Client Onboarding Hub" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role (Finance Manager) does not possess privileges to view prospective client leads or pipeline deals.
          </p>
          <a href="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4.5 rounded-lg flex items-center gap-1.5 mt-5 shadow-md shadow-indigo-600/10 cursor-pointer">
            Return to Operations Dashboard
          </a>
        </main>
      </div>
    );
  }

  // Handle Drag / Move Lead Stage
  const handleMoveStage = async (leadId: string, currentStage: string) => {
    const stages = ['new', 'contacted', 'proposal', 'onboarding'];
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1];
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: nextStage } : l));
      
      const lead = leads.find(l => l.id === leadId);
      toast.success(`${lead?.company} moved to "${nextStage.toUpperCase()}" stage.`);
      
      // If moved to onboarding, add default tasks
      if (nextStage === 'onboarding') {
        const companyName = lead?.company || 'New Partner';
        const newTasks = [
          { id: 'o_' + Math.random(), leadId, company: companyName, task: 'Issue Salto RFID Smart Lock Key', completed: false },
          { id: 'o_' + Math.random(), leadId, company: companyName, task: 'Provision Wi-Fi Enterprise Profile', completed: false },
          { id: 'o_' + Math.random(), leadId, company: companyName, task: 'Set up Stripe billing subscription draft', completed: false }
        ];
        setOnboardingTasks(prev => [...prev, ...newTasks]);
      }

      // Sync to Supabase if active
      if (isSupabaseConfigured) {
        try {
          await supabase.from('leads').update({ status: nextStage }).eq('id', leadId);
        } catch (err) {
          console.error('Failed to sync lead stage update to Supabase:', err);
        }
      }
    }
  };

  // Toggle Onboarding Task completion
  const handleToggleOnboarding = (taskId: string) => {
    setOnboardingTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
    const task = onboardingTasks.find(t => t.id === taskId);
    if (task) {
      toast.success(task.completed ? `Task marked incomplete.` : `Task completed successfully!`);
    }
  };

  // Create Proposal Proposal
  const handleGenerateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propCompany) {
      toast.error('Please specify a client company.');
      return;
    }

    const calculatedTotal = propSeats * propRate;
    const generatedId = crypto.randomUUID();
    
    // Add to leads database under proposal stage
    const newLead = {
      id: generatedId,
      branch_id: selectedBranchId,
      company: propCompany,
      contact: 'General Contact',
      value: calculatedTotal,
      stage: 'proposal',
      email: `${propCompany.toLowerCase().replace(/\s+/g, '')}@demo.co`,
      phone: '+1 (555) 012-9900'
    };
    setLeads(prev => [newLead, ...prev]);
    setPropCompany('');

    toast.success(`Proposal sent to ${propCompany}! (Value: $${calculatedTotal}/mo)`);

    // Sync to Supabase if active
    if (isSupabaseConfigured) {
      try {
        await supabase.from('leads').insert([{
          id: generatedId,
          tenant_id: '00000000-0000-0000-0000-0000000000a1', // WorkSphere
          company_name: propCompany,
          contact_person: 'General Contact',
          email: `${propCompany.toLowerCase().replace(/\s+/g, '')}@demo.co`,
          phone: '+1 (555) 012-9900',
          status: 'proposal',
          notes: `Branch ID: ${selectedBranchId}, Product: ${propProduct}, Seats: ${propSeats}, Rate: $${propRate}/mo. Calculated Value: $${calculatedTotal}`
        }]);
      } catch (err) {
        console.error('Failed to insert new lead into Supabase:', err);
      }
    }
  };

  const filteredLeads = leads.filter(l => 
    l.branch_id === selectedBranchId &&
    (l.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.contact.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredOnboardingTasks = onboardingTasks.filter(t => {
    const lead = leads.find(l => l.id === t.leadId);
    if (lead) {
      return lead.branch_id === selectedBranchId;
    }
    return selectedBranchId === 'b1';
  });

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Lead Pipeline & Client Onboarding Hub" />

      {/* Navigation Switcher */}
      <div className="px-6 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <TrendingUp className="w-4 h-4 text-indigo-650" />
          <span className="font-semibold text-slate-700">Client Acquisition & Setup Pipeline</span>
        </div>

        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('leads')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'leads' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Leads Pipeline
          </button>
          <button
            onClick={() => setActiveTab('proposal')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'proposal' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Quotes & Proposals
          </button>
          <button
            onClick={() => setActiveTab('onboarding')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'onboarding' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Client Onboarding
          </button>
        </div>
      </div>

      <main className="flex-grow flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'leads' && (
            <motion.div
              key="leads"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 h-full flex flex-col"
            >
              {/* Search Control */}
              <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative max-w-sm flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search company or primary contact..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-50 pl-10 text-xs border-slate-200 h-9"
                  />
                </div>
                <Button 
                  onClick={() => {
                    toast.info("Please use the 'Quotes & Proposals' generator tab to create and add new pipeline leads!");
                  }} 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-9 text-xs flex items-center gap-1.5 rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Lead Route
                </Button>
              </div>

              {/* Kanban Pipelines Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
                {/* Column 1: New Lead */}
                <Card className="bg-slate-100/50 border-slate-200 shadow-sm flex flex-col max-h-[500px]">
                  <CardHeader className="p-3 border-b border-slate-200 bg-white/70 flex flex-row justify-between items-center shrink-0">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">New Leads</span>
                    <Badge className="bg-indigo-100 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                      {filteredLeads.filter(l => l.stage === 'new').length}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 space-y-3 overflow-y-auto flex-1">
                    {filteredLeads.filter(l => l.stage === 'new').map(lead => (
                      <div key={lead.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-slate-900 text-xs">{lead.company}</h4>
                          <span className="text-[10px] font-bold text-slate-500">${lead.value}/mo</span>
                        </div>
                        <p className="text-[10px] text-slate-450 font-semibold">Contact: {lead.contact}</p>
                        <Button 
                          onClick={() => handleMoveStage(lead.id, lead.stage)}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold h-7 rounded-md cursor-pointer flex items-center justify-center gap-1 border border-slate-250"
                        >
                          Contact Lead <ArrowRight className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Column 2: Contacted */}
                <Card className="bg-slate-100/50 border-slate-200 shadow-sm flex flex-col max-h-[500px]">
                  <CardHeader className="p-3 border-b border-slate-200 bg-white/70 flex flex-row justify-between items-center shrink-0">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Contacted</span>
                    <Badge className="bg-blue-100 text-blue-700 text-[10px] font-bold border border-blue-200">
                      {filteredLeads.filter(l => l.stage === 'contacted').length}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 space-y-3 overflow-y-auto flex-1">
                    {filteredLeads.filter(l => l.stage === 'contacted').map(lead => (
                      <div key={lead.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-slate-900 text-xs">{lead.company}</h4>
                          <span className="text-[10px] font-bold text-slate-500">${lead.value}/mo</span>
                        </div>
                        <p className="text-[10px] text-slate-450 font-semibold">Contact: {lead.contact}</p>
                        <Button 
                          onClick={() => handleMoveStage(lead.id, lead.stage)}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold h-7 rounded-md cursor-pointer flex items-center justify-center gap-1 border border-slate-250"
                        >
                          Prepare Quote <ArrowRight className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Column 3: Proposal Sent */}
                <Card className="bg-slate-100/50 border-slate-200 shadow-sm flex flex-col max-h-[500px]">
                  <CardHeader className="p-3 border-b border-slate-200 bg-white/70 flex flex-row justify-between items-center shrink-0">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Proposal Sent</span>
                    <Badge className="bg-amber-100 text-amber-705 text-[10px] font-bold border border-amber-200">
                      {filteredLeads.filter(l => l.stage === 'proposal').length}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 space-y-3 overflow-y-auto flex-1">
                    {filteredLeads.filter(l => l.stage === 'proposal').map(lead => (
                      <div key={lead.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-slate-900 text-xs">{lead.company}</h4>
                          <span className="text-[10px] font-bold text-slate-500">${lead.value}/mo</span>
                        </div>
                        <p className="text-[10px] text-slate-450 font-semibold">Contact: {lead.contact}</p>
                        <Button 
                          onClick={() => handleMoveStage(lead.id, lead.stage)}
                          className="w-full bg-indigo-650 hover:bg-indigo-755 text-white text-[10px] font-bold h-7 rounded-md cursor-pointer flex items-center justify-center gap-1"
                        >
                          Approve & Onboard <ArrowRight className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Column 4: Onboarding */}
                <Card className="bg-slate-100/50 border-slate-200 shadow-sm flex flex-col max-h-[500px]">
                  <CardHeader className="p-3 border-b border-slate-200 bg-white/70 flex flex-row justify-between items-center shrink-0">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Onboarding active</span>
                    <Badge className="bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                      {filteredLeads.filter(l => l.stage === 'onboarding').length}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 space-y-3 overflow-y-auto flex-1">
                    {filteredLeads.filter(l => l.stage === 'onboarding').map(lead => (
                      <div key={lead.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="font-extrabold text-slate-900 text-xs">{lead.company}</h4>
                          <span className="text-[10px] font-bold text-slate-500">${lead.value}/mo</span>
                        </div>
                        <p className="text-[10px] text-slate-450 font-semibold">Contact: {lead.contact}</p>
                        <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-bold uppercase py-0.5 w-max">
                          RFID & Wifi Setup
                        </Badge>
                        <Button 
                          onClick={() => {
                            setActiveTab('onboarding');
                            toast.info(`Reviewing onboarding tasks for ${lead.company}`);
                          }}
                          className="w-full bg-slate-50 hover:bg-slate-100 text-indigo-650 text-[10px] font-bold h-7 rounded-md cursor-pointer flex items-center justify-center gap-1 border border-slate-200"
                        >
                          View Checklist <ClipboardCheck className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'proposal' && (
            <motion.div
              key="proposal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Proposal Form Creator */}
              <Card className="bg-white border-slate-200 shadow-sm">
                <CardHeader className="pb-4 border-b border-slate-100">
                  <CardTitle className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    Quotation & Pricing Proposal Builder
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Draft, calculate, and send space rental proposals directly to interested clients.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <form onSubmit={handleGenerateProposal} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Prospect Company Name</label>
                      <Input
                        placeholder="e.g. Acme Innovations Corp"
                        value={propCompany}
                        onChange={(e) => setPropCompany(e.target.value)}
                        className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Desk / Office Type</label>
                        <Select value={propProduct} onValueChange={(val) => setPropProduct(val || 'hotdesk')}>
                          <SelectTrigger className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg">
                            <SelectValue placeholder="Product Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hotdesk">Hotdesk Lounge ($150/mo)</SelectItem>
                            <SelectItem value="dedicated">Dedicated Desk Enclosure ($300/mo)</SelectItem>
                            <SelectItem value="suite">Premium Executive Suite ($750/mo)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Number of Seats</label>
                        <Input
                          type="number"
                          value={propSeats}
                          onChange={(e) => setPropSeats(parseInt(e.target.value) || 1)}
                          className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Custom Base Rate per Seat ($/mo)</label>
                      <Input
                        type="number"
                        value={propRate}
                        onChange={(e) => setPropRate(parseInt(e.target.value) || 0)}
                        className="bg-slate-50/50 border-slate-200 text-xs h-9.5 rounded-lg"
                      />
                    </div>

                    <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-bold text-indigo-950">Estimated Monthly Pricing</h4>
                        <p className="text-[10px] text-indigo-500 font-semibold mt-0.5">Calculated total proposal value</p>
                      </div>
                      <span className="text-2xl font-black text-indigo-650">${propSeats * propRate} <span className="text-xs text-slate-400 font-bold">/mo</span></span>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-705 text-white font-bold h-10 text-xs flex items-center justify-center gap-1.5 rounded-lg cursor-pointer"
                    >
                      Issue & Send Pricing Proposal <Send className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Proposal Preview Mock Card */}
              <Card className="bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50 flex flex-row justify-between items-center">
                  <div>
                    <CardTitle className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
                      Live CAD-Themed Proposal Preview
                    </CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => toast.success("Proposal PDF downloaded.")} className="w-8 h-8 rounded-lg border-slate-200 cursor-pointer">
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 flex-grow flex flex-col justify-between">
                  <div className="border border-dashed border-slate-300 rounded-xl p-5 space-y-4 bg-slate-50/50">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm">{propCompany || 'Acme Partners'}</h3>
                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Draft Quotation & Layout allocation</p>
                      </div>
                      <Badge className="bg-indigo-50 text-indigo-650 border border-indigo-100 text-[8px] font-bold uppercase">
                        Active Draft
                      </Badge>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-650">
                        <span>Space Assignment:</span>
                        <span className="font-bold text-slate-800 capitalize">{propProduct} Allocation</span>
                      </div>
                      <div className="flex justify-between text-slate-650">
                        <span>Allocated Total Seats:</span>
                        <span className="font-bold text-slate-800">{propSeats} Seats</span>
                      </div>
                      <div className="flex justify-between text-slate-650">
                        <span>Target Monthly Rate:</span>
                        <span className="font-bold text-slate-800">${propRate} / seat</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3 flex justify-between items-center font-extrabold text-slate-900">
                      <span className="text-xs">Proposed Total Dues:</span>
                      <span className="text-lg text-indigo-650">${propSeats * propRate} / month</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start gap-2.5 text-[10px] text-slate-500 font-medium select-none shrink-0 mt-4">
                    <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <p>
                      This proposal will automatically create an onboarding workflow track once approved by the prospective client company, allowing immediate RFID allocation and enterprise Wi-Fi configuration.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'onboarding' && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <Card className="bg-white border-slate-200 shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100">
                  <CardTitle className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-emerald-600" />
                    Client Onboarding Workflows
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Verify client smart lock keys, Wi-Fi profiles, and recurring payment structures.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5 space-y-4">
                  <div className="divide-y divide-slate-100">
                    {filteredOnboardingTasks.map(task => (
                      <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleOnboarding(task.id)}
                            className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center cursor-pointer transition-all ${
                              task.completed 
                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                            }`}
                          >
                            {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </button>
                          <div>
                            <p className={`text-xs font-bold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                              {task.task}
                            </p>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
                              Partner: {task.company}
                            </span>
                          </div>
                        </div>

                        <Badge className={task.completed 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 text-[8px] font-bold uppercase' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200 text-[8px] font-bold uppercase'
                        }>
                          {task.completed ? 'Completed' : 'Pending Action'}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  {filteredOnboardingTasks.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-xs font-medium">
                      No client accounts are currently in the onboarding stage for this branch.
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
