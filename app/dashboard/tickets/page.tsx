'use client';

import React, { useState } from 'react';
import { useCoworkingStore } from '@/store/coworkingStore';
import Header from '@/components/dashboard/Header';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { 
  Select, SelectContent, SelectItem, 
  SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { 
  Wrench, Plus, AlertTriangle, ArrowRight, 
  CheckCircle2, Clock, ShieldAlert, Sparkles, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { TicketPriority, TicketStatus } from '@/types';

export default function TicketsPage() {
  const {
    selectedBranchId,
    branches,
    tickets,
    createTicket,
    updateTicketStatus,
    currentUser,
    currentRole
  } = useCoworkingStore();

  const selectedBranch = branches.find(b => b.id === selectedBranchId);

  // Dialog & Form state
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);

  const [ticketTitle, setTicketTitle] = useState<string>('');
  const [ticketDesc, setTicketDesc] = useState<string>('');

  if (currentRole === 'finance_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="Support & Operations Tickets" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role (Finance Manager) does not possess privileges to view or manage operational support tickets.
          </p>
          <a href="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4.5 rounded-lg flex items-center gap-1.5 mt-5 shadow-md shadow-indigo-600/10 cursor-pointer">
            Return to Operations Dashboard
          </a>
        </main>
      </div>
    );
  }
  const [priority, setPriority] = useState<TicketPriority>('low');

  // Filter tickets by current active branch and role boundaries
  const activeTickets = tickets.filter(t => {
    const isBranchMatch = t.branch_id === selectedBranchId;
    if (!isBranchMatch) return false;
    
    // Customers can only see their own logged tickets
    if (currentRole === 'customer') {
      return t.created_by === currentUser?.id || t.created_by_name === currentUser?.name;
    }
    
    // Admins and managers see all tickets for this branch
    return true;
  });

  const openTickets = activeTickets.filter(t => t.status === 'open');
  const inProgressTickets = activeTickets.filter(t => t.status === 'in_progress');
  const resolvedTickets = activeTickets.filter(t => t.status === 'resolved');

  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketTitle.trim() || !ticketDesc.trim()) {
      toast.error('Please enter title and description.');
      return;
    }

    setIsSubmitLoading(true);
    await createTicket({
      branch_id: selectedBranchId,
      branch_name: selectedBranch?.name || 'Austin',
      title: ticketTitle,
      description: ticketDesc,
      status: 'open',
      priority: priority,
      created_by: currentUser?.id || 'u_mgr',
      created_by_name: currentUser?.name || 'Alex Mercer'
    });

    setIsSubmitLoading(false);
    setIsDialogOpen(false);

    // Clear
    setTicketTitle('');
    setTicketDesc('');
    setPriority('low');

    toast.success('Operations ticket logged. Staff notified.', {
      icon: <Sparkles className="w-5 h-5 text-indigo-400" />
    });
  };

  const handleUpdateStatus = async (id: string, status: TicketStatus) => {
    if (currentRole === 'customer') {
      toast.error('Access Denied', {
        description: 'Customers are not authorized to update ticket statuses.'
      });
      return;
    }
    await updateTicketStatus(id, status);
    toast.success(`Ticket status updated to ${status}.`);
  };

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Support & Operations Tickets" />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Top Controls card */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Operational Log Dispatcher</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Log AC leakages, network dropouts, coffee refills, and coordinate maintenance operations.
            </p>
          </div>

          {/* Log Ticket Modal Trigger - ONLY visible to customer role */}
          {currentRole === 'customer' && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <Button 
                onClick={() => {
                  setTicketTitle('');
                  setTicketDesc('');
                  setIsDialogOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs h-9 cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" /> Log Operations Issue
              </Button>
              <DialogContent className="bg-white border-slate-200 text-slate-800 max-w-sm sm:max-w-md shadow-xl rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-indigo-600" />
                    Log Maintenance Issue
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-400 font-medium">
                    Track facilities, network, cleaning, or electrical incidents.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateTicketSubmit} className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-650">Incident / Title</label>
                    <Input
                      required
                      placeholder="e.g. Printer out of cyan toner"
                      value={ticketTitle}
                      onChange={(e) => setTicketTitle(e.target.value)}
                      className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-850 text-sm h-10"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-650">Detailed Description</label>
                    <Input
                      required
                      placeholder="Provide details, desk location, branch affected..."
                      value={ticketDesc}
                      onChange={(e) => setTicketDesc(e.target.value)}
                      className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-850 text-sm h-10"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-650">Severity / Priority</label>
                    <Select value={priority} onValueChange={(val) => setPriority((val || 'low') as TicketPriority)}>
                      <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-800 text-sm h-10">
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-slate-200 text-slate-800 shadow-lg">
                        <SelectItem value="low" className="cursor-pointer">Low Severity</SelectItem>
                        <SelectItem value="medium" className="cursor-pointer">Medium Priority</SelectItem>
                        <SelectItem value="high" className="cursor-pointer">High (Critical Incident)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <DialogFooter className="pt-2">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => setIsDialogOpen(false)}
                      className="text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitLoading}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
                    >
                      {isSubmitLoading ? 'Saving...' : 'Log Support incident'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* 3 Columns Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start h-full">
          
          {/* COLUMN 1: OPEN TICKETS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 glow-rose animate-pulse" />
                Open issues
              </span>
              <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] font-bold">
                {openTickets.length} Items
              </Badge>
            </div>
            
            <div className="space-y-3">
              {openTickets.map((t) => (
                <Card key={t.id} className="bg-white border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-bold font-mono">#{t.id}</span>
                      <Badge 
                        variant="outline"
                        className={cn(
                          "text-[8px] font-bold px-1.5 py-0 uppercase",
                          t.priority === 'high' && "bg-rose-50 text-rose-700 border-rose-250 glow-rose",
                          t.priority === 'medium' && "bg-amber-50 text-amber-700 border-amber-250",
                          t.priority === 'low' && "bg-slate-100 text-slate-605 border-slate-200"
                        )}
                      >
                        {t.priority}
                      </Badge>
                    </div>
                    <CardTitle className="text-xs font-bold text-slate-900 mt-1 leading-normal">{t.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    <p className="text-[11px] text-slate-500 leading-relaxed truncate-2-lines font-medium">{t.description}</p>
                    <span className="text-[9px] text-slate-450 mt-2 block font-semibold">Logged by: {t.created_by_name}</span>
                  </CardContent>
                  {currentRole !== 'customer' && (
                    <CardFooter className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                      <Button
                        onClick={() => handleUpdateStatus(t.id, 'in_progress')}
                        size="sm"
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-bold h-6 px-2 rounded flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        Start Work <ArrowRight className="w-3 h-3" />
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              ))}
              
              {openTickets.length === 0 && (
                <div className="p-8 text-center text-[11px] text-slate-450 border border-dashed border-slate-200 rounded-xl font-medium">
                  No open issues.
                </div>
              )}
            </div>
          </div>

          {/* COLUMN 2: IN PROGRESS TICKETS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                In Progress
              </span>
              <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px] font-bold">
                {inProgressTickets.length} Items
              </Badge>
            </div>
            
            <div className="space-y-3">
              {inProgressTickets.map((t) => (
                <Card key={t.id} className="bg-white border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-bold font-mono">#{t.id}</span>
                      <Badge 
                        variant="outline"
                        className={cn(
                          "text-[8px] font-bold px-1.5 py-0 uppercase",
                          t.priority === 'high' && "bg-rose-50 text-rose-700 border-rose-250 glow-rose",
                          t.priority === 'medium' && "bg-amber-50 text-amber-700 border-amber-250",
                          t.priority === 'low' && "bg-slate-100 text-slate-605 border-slate-200"
                        )}
                      >
                        {t.priority}
                      </Badge>
                    </div>
                    <CardTitle className="text-xs font-bold text-slate-900 mt-1 leading-normal">{t.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    <p className="text-[11px] text-slate-500 leading-relaxed truncate-2-lines font-medium">{t.description}</p>
                    <span className="text-[9px] text-slate-450 mt-2 block font-semibold">Logged by: {t.created_by_name}</span>
                  </CardContent>
                  {currentRole !== 'customer' && (
                    <CardFooter className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                      <Button
                        onClick={() => handleUpdateStatus(t.id, 'resolved')}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold h-6 px-2 rounded flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        Resolve ticket <CheckCircle2 className="w-3.5 h-3.5" />
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              ))}
              
              {inProgressTickets.length === 0 && (
                <div className="p-8 text-center text-[11px] text-slate-450 border border-dashed border-slate-200 rounded-xl font-medium">
                  No issues in progress.
                </div>
              )}
            </div>
          </div>

          {/* COLUMN 3: RESOLVED TICKETS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Resolved issues
              </span>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-250 text-[10px] font-bold">
                {resolvedTickets.length} Items
              </Badge>
            </div>
            
            <div className="space-y-3">
              {resolvedTickets.map((t) => (
                <Card key={t.id} className="bg-white border-slate-200 opacity-70 flex flex-col justify-between shadow-sm">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-bold font-mono">#{t.id}</span>
                      <Badge 
                        variant="outline"
                        className="bg-emerald-50 text-emerald-705 border-emerald-200 text-[8px] font-bold px-1.5 py-0 uppercase"
                      >
                        Resolved
                      </Badge>
                    </div>
                    <CardTitle className="text-xs font-bold text-slate-400 mt-1 leading-normal line-through">{t.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    <p className="text-[11px] text-slate-400 leading-relaxed truncate-2-lines line-through font-medium">{t.description}</p>
                    <span className="text-[9px] text-slate-400 mt-2 block font-semibold">Logged by: {t.created_by_name}</span>
                  </CardContent>
                  <CardFooter className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/30 flex justify-end">
                    <span className="text-[9.5px] text-emerald-750 font-bold uppercase tracking-wider">Session Resolved</span>
                  </CardFooter>
                </Card>
              ))}
              
              {resolvedTickets.length === 0 && (
                <div className="p-8 text-center text-[11px] text-slate-450 border border-dashed border-slate-200 rounded-xl font-medium">
                  No resolved tickets yet.
                </div>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
