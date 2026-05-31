'use client';

import React, { useState } from 'react';
import Header from '@/components/dashboard/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, CheckSquare, MessageSquare, Send, Plus, 
  Trash2, Sparkles, Smile, ShieldCheck, CheckCircle2, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useCoworkingStore } from '@/store/coworkingStore';

// Mock Employees Data
const initialStaff = [
  { id: 'st1', branch_id: 'b1', name: 'Aditi Sharma', role: 'Community Manager', shift: '09:00 - 18:00', status: 'Active', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  { id: 'st2', branch_id: 'b2', name: 'Kabir Mehta', role: 'Facilities Technician', shift: '08:00 - 17:00', status: 'Active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
  { id: 'st3', branch_id: 'b1', name: 'Sarah Jenkins', role: 'General Coordinator', shift: '10:00 - 19:00', status: 'On Break', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
  { id: 'st4', branch_id: 'b3', name: 'Michael Chang', role: 'IT Ops Specialist', shift: '09:00 - 18:00', status: 'Active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100' },
];

// Mock Facility Maintenance Tasks
const initialTasks = [
  { id: 't1', branch_id: 'b1', text: 'Refill premium coffee beans in Floor 1 Espresso Kitchen', assignee: 'Aditi Sharma', priority: 'medium', done: true },
  { id: 't2', branch_id: 'b2', text: 'Inspect and deep clean classroom whiteboard walls', assignee: 'Sarah Jenkins', priority: 'low', done: false },
  { id: 't3', branch_id: 'b3', text: 'Verify smart locks Salto gateway status after router upgrade', assignee: 'Michael Chang', priority: 'high', done: false },
  { id: 't4', branch_id: 'b1', text: 'Reset AC filters in corporate huddle room suites', assignee: 'Kabir Mehta', priority: 'medium', done: false },
];

// Mock Chat History
const initialMessages = [
  { id: 'm1', branch_id: 'b1', user: 'Aditi Sharma', role: 'Community Manager', text: 'Welcome Alice Smith at the front lobby. pre-registered for Diana Prince.', time: '12:28', channel: 'general' },
  { id: 'm2', branch_id: 'b1', user: 'Kabir Mehta', role: 'Facilities Technician', text: 'Working on corporate AC filter resets. floor 2 suites completed.', time: '12:35', channel: 'facilities' },
  { id: 'm3', branch_id: 'b2', user: 'Michael Chang', role: 'IT Ops Specialist', text: 'Stripe webhook simulation testing successfully passed. Auto invoice drafts active.', time: '12:38', channel: 'billing-ops' },
];

export default function OperationsPage() {
  const { currentRole, selectedBranchId } = useCoworkingStore();
  const [staff, setStaff] = useState(initialStaff);
  const [tasks, setTasks] = useState(initialTasks);
  const [messages, setMessages] = useState(initialMessages);
  const [chatInput, setChatInput] = useState('');
  const [activeChannel, setActiveChannel] = useState<'general' | 'facilities' | 'billing-ops'>('general');
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks' | 'team'>('chat');
  const [newTaskText, setNewTaskText] = useState('');

  if (currentRole === 'finance_manager') {
    return (
      <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
        <Header title="Operations & Team Workspace" />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 animate-bounce">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Your active security role (Finance Manager) does not possess privileges to access internal coworking team chats or daily facilities operations.
          </p>
          <a href="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9 px-4.5 rounded-lg flex items-center gap-1.5 mt-5 shadow-md shadow-indigo-600/10 cursor-pointer">
            Return to Operations Dashboard
          </a>
        </main>
      </div>
    );
  }

  // Filter listings by branch
  const filteredStaff = staff.filter(s => s.branch_id === selectedBranchId);
  const filteredTasks = tasks.filter(t => t.branch_id === selectedBranchId);
  const branchMessages = messages.filter(m => m.branch_id === selectedBranchId);

  // Handle send operations message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = {
      id: 'm_' + Math.random(),
      branch_id: selectedBranchId,
      user: 'Alex Mercer', // Admin persona
      role: 'Super Admin',
      text: chatInput,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      channel: activeChannel
    };

    setMessages(prev => [...prev, newMsg]);
    setChatInput('');
    toast.success(`Message sent in #${activeChannel}`);
  };

  // Handle task toggles
  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: !t.done } : t));
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      toast.success(task.done ? 'Task marked active.' : 'Task completed successfully!');
    }
  };

  // Add custom operation task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask = {
      id: 't_' + Math.random(),
      branch_id: selectedBranchId,
      text: newTaskText,
      assignee: filteredStaff[0]?.name || 'Aditi Sharma',
      priority: 'medium',
      done: false
    };

    setTasks(prev => [...prev, newTask]);
    setNewTaskText('');
    toast.success('Internal task created successfully.');
  };

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Operations & Team Workspace" />

      {/* Navigation Switcher */}
      <div className="px-6 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Users className="w-4 h-4 text-indigo-650" />
          <span className="font-semibold text-slate-700">Team Collaboration & Facility Management</span>
        </div>

        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'chat' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Team Chat
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'tasks' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Internal Tasks
          </button>
          <button
            onClick={() => setActiveTab('team')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'team' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Employee Management
          </button>
        </div>
      </div>

      <main className="flex-grow flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence mode="wait">
          {activeTab === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[480px] overflow-hidden"
            >
              {/* Channel List */}
              <Card className="bg-white border-slate-200 shadow-sm lg:col-span-1 flex flex-col h-full">
                <CardHeader className="p-4 border-b border-slate-100 shrink-0">
                  <CardTitle className="text-[10px] font-extrabold text-slate-405 uppercase tracking-wider">
                    Ops Channels
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 space-y-1.5 flex-grow overflow-y-auto">
                  {(['general', 'facilities', 'billing-ops'] as const).map(channel => (
                    <button
                      key={channel}
                      onClick={() => setActiveChannel(channel)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        activeChannel === channel
                          ? 'bg-indigo-50 text-indigo-950 border-l-3 border-indigo-600'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                      }`}
                    >
                      <span>#{channel}</span>
                      {branchMessages.filter(m => m.channel === channel).length > 0 && (
                        <Badge className="bg-indigo-100 text-indigo-705 border border-indigo-200 text-[9px] font-bold">
                          {branchMessages.filter(m => m.channel === channel).length}
                        </Badge>
                      )}
                    </button>
                  ))}
                </CardContent>
              </Card>

              {/* Chat Viewport */}
              <Card className="bg-white border-slate-200 shadow-sm lg:col-span-3 flex flex-col h-full">
                <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between shrink-0 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-650" />
                    <span className="font-extrabold text-slate-900 text-xs capitalize">#{activeChannel} Ops Feed</span>
                  </div>
                  <Badge className="bg-indigo-50 text-indigo-650 border border-indigo-100 text-[9px] font-bold uppercase tracking-wide">
                    Live Broadcast Active
                  </Badge>
                </CardHeader>

                {/* Messages Feed */}
                <CardContent className="p-4 space-y-3.5 flex-grow overflow-y-auto flex flex-col justify-end min-h-[300px]">
                  {branchMessages.filter(m => m.channel === activeChannel).map(msg => (
                    <div key={msg.id} className="flex items-start gap-3 text-xs">
                      <div className="w-7.5 h-7.5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 font-bold border border-slate-200 text-slate-700 capitalize">
                        {msg.user[0]}
                      </div>
                      <div className="space-y-0.5 max-w-[85%]">
                        <div className="flex items-baseline gap-2">
                          <span className="font-bold text-slate-800">{msg.user}</span>
                          <span className="text-[9px] text-slate-400 font-bold uppercase">{msg.role}</span>
                          <span className="text-[9px] text-slate-350">{msg.time}</span>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-slate-700 font-medium leading-relaxed">
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  ))}
                  {branchMessages.filter(m => m.channel === activeChannel).length === 0 && (
                    <div className="text-center py-6 text-xs text-slate-400 font-medium">
                      No operational logs in #{activeChannel} for this branch.
                    </div>
                  )}
                </CardContent>

                {/* Input Area */}
                <CardFooter className="p-3 border-t border-slate-100 shrink-0">
                  <form onSubmit={handleSendMessage} className="w-full flex gap-2">
                    <Input
                      placeholder={`Send a secure broadcast to #${activeChannel}...`}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-xs focus:bg-white flex-grow h-9.5 rounded-lg"
                    />
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-705 text-white h-9.5 px-4 rounded-lg cursor-pointer">
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Add Task Box */}
              <Card className="bg-white border-slate-200 shadow-sm">
                <CardContent className="p-4">
                  <form onSubmit={handleAddTask} className="flex gap-2">
                    <Input
                      placeholder="Add an operational facility checklist item (e.g. Sanitize Floor 3 cabins)..."
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      className="bg-slate-50 border-slate-200 text-xs h-9.5 focus:bg-white rounded-lg flex-grow"
                    />
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-9.5 text-xs rounded-lg cursor-pointer flex items-center gap-1">
                      <Plus className="w-4 h-4" /> Add Task
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Tasks List */}
              <Card className="bg-white border-slate-200 shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-100">
                  <CardTitle className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-indigo-650" />
                    Internal Facility Taskboard Checklist
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Track general maintenance, inventory status, and smart locks routing tasks daily.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5 space-y-3.5">
                  {filteredTasks.map(task => (
                    <div key={task.id} className="flex items-center justify-between gap-4 py-2 border-b border-slate-50 last:border-0 select-none">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id)}
                          className={`w-5.5 h-5.5 rounded-md border flex items-center justify-center cursor-pointer transition-all ${
                            task.done 
                              ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse' 
                              : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                          }`}
                        >
                          {task.done && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <p className={`text-xs font-bold ${task.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                            {task.text}
                          </p>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
                            Assigned to: {task.assignee}
                          </span>
                        </div>
                      </div>

                      <Badge className={
                        task.priority === 'high' ? 'bg-rose-50 text-rose-600 border border-rose-100 text-[8px] font-bold uppercase' :
                        task.priority === 'medium' ? 'bg-amber-50 text-amber-600 border border-amber-100 text-[8px] font-bold uppercase' :
                        'bg-slate-100 text-slate-500 border border-slate-200 text-[8px] font-bold uppercase'
                      }>
                        {task.priority} Priority
                      </Badge>
                    </div>
                  ))}
                  {filteredTasks.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-xs font-medium">
                      No operational facility tasks pending for this branch.
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'team' && (
            <motion.div
              key="team"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {filteredStaff.map(member => (
                <Card key={member.id} className="bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
                  <CardHeader className="pb-3 bg-slate-50/50 border-b border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                      />
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs">{member.name}</h4>
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5 block">{member.role}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Shift Schedule:</span>
                      <span className="font-extrabold text-slate-700">{member.shift}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Active Status:</span>
                      <Badge className={
                        member.status === 'Active' 
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-bold py-0.5' 
                          : 'bg-amber-50 text-amber-600 border border-amber-100 text-[9px] font-bold py-0.5'
                      }>
                        {member.status}
                      </Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="py-2.5 bg-slate-50/50 border-t border-slate-100 px-4 justify-between">
                    <Button
                      onClick={() => {
                        toast.success(`Broadcasting shift assignment alert to ${member.name}`);
                      }}
                      className="w-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold h-7.5 text-[10px] rounded-md cursor-pointer transition-all"
                    >
                      Assign Tasks
                    </Button>
                  </CardFooter>
                </Card>
              ))}
              {filteredStaff.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs font-medium lg:col-span-4">
                  No employee profiles registered under this branch.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
