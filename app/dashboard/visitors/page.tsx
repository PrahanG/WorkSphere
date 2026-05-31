'use client';

import React, { useState } from 'react';
import { useCoworkingStore } from '@/store/coworkingStore';
import Header from '@/components/dashboard/Header';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { 
  UserCheck, UserPlus, Users, ArrowUpRight, 
  Plus, CheckSquare, Search, Coffee, ShieldCheck, DoorOpen, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function VisitorsPage() {
  const {
    visitors,
    addVisitor,
    checkInVisitor,
    checkOutVisitor,
    currentUser,
    currentRole,
    selectedBranchId
  } = useCoworkingStore();

  // Search & Dialog state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);

  // Form Fields
  const [visitorName, setVisitorName] = useState<string>('');
  const [visitorEmail, setVisitorEmail] = useState<string>('');
  const [visitorCompany, setVisitorCompany] = useState<string>('');
  const [hostName, setHostName] = useState<string>('');
  const [arrivalDate, setArrivalDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [arrivalTime, setArrivalTime] = useState<string>('10:00');
  const [purpose, setPurpose] = useState<string>('');

  if (currentRole === 'finance_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="Smart Visitor Management" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role (Finance Manager) does not possess privileges to manage smart visitor check-ins or lobby logs.
          </p>
          <a href="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4.5 rounded-lg flex items-center gap-1.5 mt-5 shadow-md shadow-indigo-600/10 cursor-pointer">
            Return to Operations Dashboard
          </a>
        </main>
      </div>
    );
  }

  // Filter visitors to only display ones belonging to the selected branch
  const branchVisitors = visitors.filter(vis => vis.branch_id === selectedBranchId);

  const filteredVisitors = branchVisitors.filter(vis => {
    return vis.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           (vis.company && vis.company.toLowerCase().includes(searchQuery.toLowerCase())) || 
           (vis.host_name && vis.host_name.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const totalCount = branchVisitors.length;
  const checkedInCount = branchVisitors.filter(v => v.status === 'checked_in').length;
  const registeredCount = branchVisitors.filter(v => v.status === 'registered').length;
  const checkedOutCount = branchVisitors.filter(v => v.status === 'checked_out').length;

  const handleRegisterVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorEmail.trim() || !hostName.trim()) {
      toast.error('Please enter name, email, and host.');
      return;
    }

    setIsSubmitLoading(true);
    const expectedArrivalISO = `${arrivalDate}T${arrivalTime}:00Z`;

    await addVisitor({
      name: visitorName,
      email: visitorEmail,
      company: visitorCompany,
      host_id: 'u_host_' + Math.random().toString(36).substr(2, 5),
      host_name: hostName,
      expected_arrival: expectedArrivalISO,
      purpose: purpose
    });

    setIsSubmitLoading(false);
    setIsDialogOpen(false);
    
    // Clear inputs
    setVisitorName('');
    setVisitorEmail('');
    setVisitorCompany('');
    setHostName('');
    setPurpose('');

    toast.success('Visitor registered successfully!');
  };

  const handleCheckIn = async (id: string, name: string) => {
    await checkInVisitor(id);
    toast.success(`${name} has checked in to lobby. Host notified.`);
  };

  const handleCheckOut = async (id: string, name: string) => {
    await checkOutVisitor(id);
    toast.success(`${name} checked out. Visit session ended.`);
  };

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Smart Visitor Management" />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* 1. Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Total Visits</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">{totalCount}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100">
                <Users className="w-4.5 h-4.5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Checked In</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">{checkedInCount}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <UserCheck className="w-4.5 h-4.5 animate-pulse" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Expected (Reg)</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">{registeredCount}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-605 flex items-center justify-center border border-amber-100">
                <Users className="w-4.5 h-4.5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Checked Out</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">{checkedOutCount}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center border border-slate-200">
                <DoorOpen className="w-4.5 h-4.5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 2. Controls & List Grid */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Live Visitor Logs</CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                Check-in, track, and register front lobby visitors instantly.
              </CardDescription>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
              {/* Search */}
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Filter name, company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-xs h-9 pl-9 w-full rounded-lg"
                />
              </div>

              {/* Add Visitor Trigger */}
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button 
                  onClick={() => setIsDialogOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs h-9 cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
                >
                  <UserPlus className="w-4.5 h-4.5" /> Pre-Register
                </Button>
                
                <DialogContent className="bg-white border-slate-200 text-slate-800 max-w-sm sm:max-w-md shadow-xl rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <UserPlus className="w-5 h-5 text-indigo-600" />
                      Pre-Register Visitor
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-400 font-medium">
                      Create expected visitor records for front desk checking.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleRegisterVisitor} className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Visitor Name</label>
                        <Input
                          required
                          placeholder="Alice Cooper"
                          value={visitorName}
                          onChange={(e) => setVisitorName(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Company (Optional)</label>
                        <Input
                          placeholder="Cyberdyne Systems"
                          value={visitorCompany}
                          onChange={(e) => setVisitorCompany(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-650">Visitor Email</label>
                      <Input
                        required
                        type="email"
                        placeholder="alice@cyberdyne.co"
                        value={visitorEmail}
                        onChange={(e) => setVisitorEmail(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-650">Host Employee</label>
                      <Input
                        required
                        placeholder="e.g. Diana Prince"
                        value={hostName}
                        onChange={(e) => setHostName(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Arrival Date</label>
                        <Input
                          type="date"
                          required
                          value={arrivalDate}
                          onChange={(e) => setArrivalDate(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Arrival Time</label>
                        <Input
                          type="time"
                          required
                          value={arrivalTime}
                          onChange={(e) => setArrivalTime(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-650">Purpose of Visit</label>
                      <Input
                        placeholder="e.g. Partnership sync, API integration"
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-sm h-10"
                      />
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
                        {isSubmitLoading ? 'Saving...' : 'Register Visitor'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/75 border-b border-slate-200/80">
                <TableRow className="border-slate-200 hover:bg-transparent">
                  <TableHead className="text-slate-550 font-bold text-xs py-3 pl-6">Visitor Info</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Host Employee</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Expected Arrival</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Purpose</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Lobby Logins</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Status</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs text-right pr-6">Quick Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredVisitors.map((vis) => (
                  <TableRow key={vis.id} className="border-slate-100 hover:bg-slate-50/30">
                    <TableCell className="py-3.5 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-xs text-slate-600 border border-slate-200 flex items-center justify-center font-bold">
                          {vis.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 text-xs">{vis.name}</span>
                          <span className="text-[10px] text-slate-400 mt-0.5 font-medium">{vis.company || 'Private Guest'}</span>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell className="text-xs text-slate-700 font-semibold">
                      {vis.host_name || 'Front Reception'}
                    </TableCell>
 
                    <TableCell className="text-xs text-slate-500 font-medium">
                      {new Date(vis.expected_arrival).toLocaleDateString()} at{' '}
                      {new Date(vis.expected_arrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
 
                    <TableCell className="text-xs text-slate-500 font-medium max-w-[150px] truncate">
                      {vis.purpose || 'Client Sync'}
                    </TableCell>
 
                    <TableCell className="text-[10px] text-slate-400 space-y-0.5 font-medium">
                      {vis.checked_in_time && (
                        <div>In: {new Date(vis.checked_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      )}
                      {vis.checked_out_time && (
                        <div>Out: {new Date(vis.checked_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      )}
                      {!vis.checked_in_time && <div>—</div>}
                    </TableCell>
 
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={cn(
                          "text-[9px] font-bold px-2 py-0.5",
                          vis.status === 'registered' && "bg-amber-50 text-amber-700 border-amber-200",
                          vis.status === 'checked_in' && "bg-emerald-50 text-emerald-700 border-emerald-200 glow-emerald",
                          vis.status === 'checked_out' && "bg-slate-100 text-slate-500 border-slate-200"
                        )}
                      >
                        {vis.status === 'registered' ? 'Registered' : vis.status === 'checked_in' ? 'Checked In' : 'Checked Out'}
                      </Badge>
                    </TableCell>
 
                    <TableCell className="text-right pr-6">
                      {vis.status === 'registered' && (
                        <Button 
                          onClick={() => handleCheckIn(vis.id, vis.name)}
                          size="sm" 
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] h-7 px-2.5 rounded cursor-pointer shadow-sm"
                        >
                          Check In
                        </Button>
                      )}
                      {vis.status === 'checked_in' && (
                        <Button 
                          onClick={() => handleCheckOut(vis.id, vis.name)}
                          size="sm" 
                          className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] h-7 px-2.5 rounded cursor-pointer shadow-sm"
                        >
                          Check Out
                        </Button>
                      )}
                      {vis.status === 'checked_out' && (
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Archived</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
 
                {filteredVisitors.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-400 font-medium">
                      No visitor records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </main>
    </div>
  );
}
