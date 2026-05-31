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
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { 
  Receipt, Plus, DollarSign, AlertCircle, 
  CreditCard, Printer, Search, Download, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Invoice } from '@/types';

export default function BillingPage() {
  const {
    invoices,
    createInvoice,
    payInvoice,
    currentUser,
    currentRole
  } = useCoworkingStore();

  // Search & Dialog state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);

  // Form Fields
  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // default 14 days
  );

  const filteredInvoices = invoices.filter(inv => {
    return inv.client_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           inv.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
           inv.client_email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const totalPending = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0);
  const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amount, 0);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !amount) {
      toast.error('Please enter name, email, and amount.');
      return;
    }

    setIsSubmitLoading(true);
    await createInvoice({
      client_id: 'u_client_' + Math.random().toString(36).substr(2, 5),
      client_name: clientName,
      client_email: clientEmail,
      amount: parseFloat(amount),
      status: 'pending',
      due_date: dueDate
    });

    setIsSubmitLoading(false);
    setIsCreateOpen(false);

    // Clear
    setClientName('');
    setClientEmail('');
    setAmount('');

    toast.success('New invoice draft generated & dispatched.');
  };

  const handlePayInvoice = async (id: string) => {
    await payInvoice(id);
    setIsDetailOpen(false);
    toast.success(`Invoice ${id} marked as Paid.`);
  };

  const selectedInvoice = invoices.find(i => i.id === selectedInvoiceId);

  const handleViewDetails = (id: string) => {
    setSelectedInvoiceId(id);
    setIsDetailOpen(true);
  };

  const handlePrint = () => {
    toast.info('Formatting document layout for system print...', { duration: 1500 });
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  if (currentRole === 'branch_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="Billing & Invoices" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role (Floor Manager) does not possess privileges to manage platform-wide financial records and invoices.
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
      <Header title="Billing & Invoices" />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* 1. Invoices stats indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Total Revenue Paid</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">${totalPaid.toFixed(2)}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-650" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Pending Receivables</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">${totalPending.toFixed(2)}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-605 flex items-center justify-center border border-amber-100">
                <CreditCard className="w-5 h-5 text-amber-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">Overdue Receivables</span>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">${totalOverdue.toFixed(2)}</h3>
              </div>
              <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
                <AlertCircle className="w-5 h-5 text-rose-650" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 2. Operations logs / Invoices Table */}
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="pb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Client Invoices</CardTitle>
              <CardDescription className="text-xs text-slate-500 mt-0.5 font-medium">
                Overview of branch client billing status and payment actions.
              </CardDescription>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
              {/* Search */}
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Invoice, name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-800 text-xs h-9 pl-9 w-full rounded-lg"
                />
              </div>

              {/* Create Invoice Trigger */}
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <Button 
                  onClick={() => setIsCreateOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs h-9 cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4.5 h-4.5" /> Draft Invoice
                </Button>
                <DialogContent className="bg-white border-slate-200 text-slate-800 max-w-sm sm:max-w-md shadow-xl rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-indigo-600" />
                      Create Invoice Draft
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-400 font-medium">
                      Draft a dedicated invoice to a specific member client.
                    </DialogDescription>
                  </DialogHeader>

                  <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-650">Client Name</label>
                      <Input
                        required
                        placeholder="Johnathan Davis"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-850 text-sm h-10"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-650">Client Email</label>
                      <Input
                        required
                        type="email"
                        placeholder="jdavis@ventures.io"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-855 text-sm h-10"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Amount ($)</label>
                        <Input
                          required
                          type="number"
                          step="0.01"
                          placeholder="450.00"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-850 text-sm h-10"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-650">Due Date</label>
                        <Input
                          type="date"
                          required
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="bg-slate-50 border-slate-200 focus-visible:ring-indigo-500/50 text-slate-850 text-sm h-10"
                        />
                      </div>
                    </div>

                    <DialogFooter className="pt-2">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        onClick={() => setIsCreateOpen(false)}
                        className="text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitLoading}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
                      >
                        {isSubmitLoading ? 'Saving...' : 'Generate Invoice'}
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
                  <TableHead className="text-slate-550 font-bold text-xs py-3 pl-6">Invoice ID</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Client Name</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Amount Due</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Issue Date</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Due Date</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs">Payment Status</TableHead>
                  <TableHead className="text-slate-550 font-bold text-xs text-right pr-6">Quick Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <TableRow key={inv.id} className="border-slate-100 hover:bg-slate-50/30">
                    <TableCell className="py-3.5 pl-6 font-mono text-[11px] font-bold text-slate-500">
                      #{inv.id.toUpperCase()}
                    </TableCell>
                    
                    <TableCell className="py-3.5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-xs">{inv.client_name}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 font-medium">{inv.client_email}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell className="text-xs font-extrabold text-slate-900">
                      ${inv.amount.toFixed(2)}
                    </TableCell>

                    <TableCell className="text-xs text-slate-500 font-medium">
                      {inv.issue_date}
                    </TableCell>

                    <TableCell className="text-xs text-slate-500 font-medium">
                      {inv.due_date}
                    </TableCell>

                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={cn(
                          "text-[9px] font-bold px-2 py-0.5",
                          inv.status === 'paid' && "bg-emerald-50 text-emerald-700 border-emerald-250 glow-emerald",
                          inv.status === 'pending' && "bg-amber-50 text-amber-700 border-amber-250",
                          inv.status === 'overdue' && "bg-rose-50 text-rose-700 border-rose-250 glow-rose"
                        )}
                      >
                        {inv.status.toUpperCase()}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          onClick={() => handleViewDetails(inv.id)}
                          variant="ghost" 
                          size="sm" 
                          className="h-7 text-[10px] font-bold hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          Details
                        </Button>
                        
                        {(inv.status === 'pending' || inv.status === 'overdue') && (
                          <Button 
                            onClick={() => handlePayInvoice(inv.id)}
                            size="sm" 
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] h-7 px-2.5 rounded cursor-pointer shadow-sm"
                          >
                            Mark Paid
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {filteredInvoices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-xs text-slate-400 font-medium">
                      No invoices found matching query parameters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </main>

      {/* Invoice Details Print Receipt Preview dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="bg-white border-slate-200 text-slate-800 max-w-sm sm:max-w-md shadow-xl rounded-2xl overflow-hidden p-0">
          
          {/* Visual blueprint header */}
          <div className="bg-slate-50 px-6 py-5 border-b border-slate-200">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] uppercase font-extrabold tracking-widest text-indigo-600 block mb-0.5">Tax Invoice Statement</span>
                <DialogTitle className="text-lg font-bold text-slate-900">
                  Invoice #{selectedInvoice?.id.toUpperCase()}
                </DialogTitle>
              </div>
              <Badge 
                variant="outline"
                className={cn(
                  "text-[9px] font-bold px-2 py-0.5",
                  selectedInvoice?.status === 'paid' && "bg-emerald-50 text-emerald-700 border-emerald-250 glow-emerald",
                  selectedInvoice?.status === 'pending' && "bg-amber-50 text-amber-700 border-amber-250",
                  selectedInvoice?.status === 'overdue' && "bg-rose-50 text-rose-700 border-rose-250 glow-rose"
                )}
              >
                {selectedInvoice?.status.toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="p-6 space-y-5 text-xs text-slate-650 leading-normal font-medium">
            
            {/* Bill details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Operator Hub</span>
                <span className="font-bold text-slate-800 block mt-0.5">WorkSphere Space Austin</span>
                <span className="text-[10px] text-slate-500 block font-medium">701 Brazos St, Austin, TX</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Billed To</span>
                <span className="font-bold text-slate-800 block mt-0.5">{selectedInvoice?.client_name}</span>
                <span className="text-[10px] text-slate-500 block truncate font-medium">{selectedInvoice?.client_email}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <span className="text-[9px] text-slate-400 uppercase font-bold block">Inventory Breakdown</span>
              
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>SaaS Coworking Seat subscription</span>
                  <span className="font-extrabold text-slate-800">${((selectedInvoice?.amount || 100) * 0.9).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Sales Tax (VAT 8%)</span>
                  <span>${((selectedInvoice?.amount || 100) * 0.08).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Platform Operations Fee (2%)</span>
                  <span>${((selectedInvoice?.amount || 100) * 0.02).toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between font-extrabold text-slate-950 text-sm">
                  <span>Invoice Grand Total</span>
                  <span className="text-indigo-600">${selectedInvoice?.amount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
              <div>
                <span className="text-slate-400 block font-bold">Issue Date:</span>
                <span className="font-bold text-slate-700">{selectedInvoice?.issue_date}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-bold">Due Date:</span>
                <span className="font-bold text-slate-700">{selectedInvoice?.due_date}</span>
              </div>
            </div>

          </div>

          <DialogFooter className="bg-slate-50/75 border-t border-slate-200 px-6 py-4">
            <Button 
              onClick={handlePrint}
              variant="outline" 
              className="bg-white border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-800 text-xs cursor-pointer flex items-center gap-1 h-9 mr-auto shadow-sm"
            >
              <Printer className="w-3.5 h-3.5 text-slate-550" /> Print Receipt
            </Button>

            <Button 
              onClick={() => setIsDetailOpen(false)}
              variant="ghost" 
              className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs h-9 cursor-pointer"
            >
              Close
            </Button>
            
            {(selectedInvoice?.status === 'pending' || selectedInvoice?.status === 'overdue') && (
              <Button
                onClick={() => handlePayInvoice(selectedInvoice.id)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-9 cursor-pointer shadow-sm"
              >
                Settle Invoice
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
