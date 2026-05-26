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
  CalendarCheck, Users, Monitor, Coffee, Sparkles, 
  Clock, Plus, ShieldCheck 
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function MeetingRoomsPage() {
  const {
    selectedBranchId,
    meetingRooms,
    roomBookings,
    bookRoom
  } = useCoworkingStore();

  // Filters state
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [bookingName, setBookingName] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState<string>('10:00-11:00');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);

  // Filter rooms by current active branch
  const activeRooms = meetingRooms.filter(r => r.branch_id === selectedBranchId);

  // Get active room bookings
  const activeBookings = roomBookings.filter(rb => 
    activeRooms.map(r=>r.id).includes(rb.room_id)
  );

  const handleBookRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId || !bookingName.trim()) {
      toast.error('Please fill out all fields.');
      return;
    }

    setIsSubmitLoading(true);
    const room = activeRooms.find(r => r.id === selectedRoomId);
    
    // Construct ISO start & end times based on slot
    const [startHour, endHour] = timeSlot.split('-');
    const startTimeISO = `${bookingDate}T${startHour}:00:00Z`;
    const endTimeISO = `${bookingDate}T${endHour}:00:00Z`;

    const success = await bookRoom(
      selectedRoomId,
      'u_client_' + Math.random().toString(36).substr(2, 5),
      bookingName,
      startTimeISO,
      endTimeISO
    );

    setIsSubmitLoading(false);
    setIsDialogOpen(false);

    if (success) {
      toast.success(`${room?.name} reserved successfully for ${bookingName}!`, {
        icon: <Sparkles className="w-5 h-5 text-indigo-500" />
      });
    } else {
      toast.error('Booking failed. Time slot might be unavailable.');
    }
  };

  const getAmenitiesIcons = (amenity: string) => {
    if (amenity.toLowerCase().includes('display') || amenity.toLowerCase().includes('tv') || amenity.toLowerCase().includes('projector')) {
      return <Monitor className="w-3.5 h-3.5 text-indigo-650" />;
    }
    if (amenity.toLowerCase().includes('coffee') || amenity.toLowerCase().includes('catering')) {
      return <Coffee className="w-3.5 h-3.5 text-emerald-600" />;
    }
    return <Sparkles className="w-3.5 h-3.5 text-slate-500" />;
  };

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      <Header title="Meeting Rooms Scheduler" />

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Main Controls Card */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Interactive Reservations Hub</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Select room, configure timeslot, and assign credentials.
            </p>
          </div>

          {/* Book Room Modal Trigger */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button 
              onClick={() => {
                setSelectedRoomId(activeRooms[0]?.id || '');
                setBookingName('');
                setIsDialogOpen(true);
              }}
              className="bg-indigo-650 hover:bg-indigo-755 text-white font-semibold text-xs h-9 cursor-pointer shadow-sm flex items-center gap-1.5 rounded-lg"
            >
              <Plus className="w-4 h-4" /> Book Room Slot
            </Button>
            
            <DialogContent className="bg-white border border-slate-200 text-slate-900 max-w-sm sm:max-w-md shadow-lg rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-indigo-650" />
                  Reserve Meeting Room
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-medium">
                  Book spaces for client check-ins, streams, or project reviews.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleBookRoomSubmit} className="space-y-4 pt-2">
                
                {/* Select Room */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Room Classification</label>
                  <Select value={selectedRoomId} onValueChange={(val) => setSelectedRoomId(val || '')}>
                    <SelectTrigger className="bg-white border-slate-200 text-slate-800 text-sm h-10">
                      <SelectValue placeholder="Select a room" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-slate-200 text-slate-800">
                      {activeRooms.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name} ({r.capacity} Pax)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Host name */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Booking Name / Company</label>
                  <Input
                    required
                    placeholder="e.g. Acme Corp Sync"
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    className="bg-white border-slate-200 text-slate-800 text-sm h-10"
                  />
                </div>

                {/* Date Selection */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Booking Date</label>
                  <Input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="bg-white border-slate-200 text-slate-800 text-sm h-10"
                  />
                </div>

                {/* Select Slot */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Time Frame Slot</label>
                  <Select value={timeSlot} onValueChange={(val) => setTimeSlot(val || '')}>
                    <SelectTrigger className="bg-white border-slate-200 text-slate-800 text-sm h-10">
                      <SelectValue placeholder="Select slot" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-slate-200 text-slate-800">
                      <SelectItem value="09-10">09:00 AM - 10:00 AM</SelectItem>
                      <SelectItem value="10-11">10:00 AM - 11:00 AM</SelectItem>
                      <SelectItem value="11-12">11:00 AM - 12:00 PM</SelectItem>
                      <SelectItem value="13-14">01:00 PM - 02:00 PM</SelectItem>
                      <SelectItem value="14-15">02:00 PM - 03:00 PM</SelectItem>
                      <SelectItem value="15-16">03:00 PM - 04:00 PM</SelectItem>
                      <SelectItem value="16-17">04:00 PM - 05:00 PM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Estimate rates preview */}
                <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-xs text-indigo-950 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Hourly Room Rate:</span>
                    <span>
                      ${activeRooms.find(r=>r.id===selectedRoomId)?.hourly_rate || 50}.00/hr
                    </span>
                  </div>
                </div>

                <DialogFooter className="pt-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    className="text-slate-650 hover:bg-slate-100 border-slate-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitLoading}
                    className="bg-indigo-650 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
                  >
                    {isSubmitLoading ? 'Saving...' : 'Book Room Slot'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Meeting Rooms Grid Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeRooms.map((room) => {
            const bookingsForRoom = activeBookings.filter(b => b.room_id === room.id);

            return (
              <Card key={room.id} className="bg-white border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
                <CardHeader className="pb-3 bg-slate-50 border-b border-slate-150">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-150 text-[10px] font-bold">
                      ${room.hourly_rate}/hour
                    </Badge>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-extrabold">
                      <Users className="w-3.5 h-3.5 text-indigo-650" />
                      {room.capacity} Pax Capacity
                    </div>
                  </div>
                  <CardTitle className="text-base font-bold text-slate-900 mt-2">{room.name}</CardTitle>
                </CardHeader>
                
                <CardContent className="py-4 space-y-4 flex-1">
                  
                  {/* Amenities */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold">Specs & Utilities</span>
                    <div className="flex flex-wrap gap-1.5">
                      {room.amenities.map((am, i) => (
                        <Badge 
                          key={i} 
                          variant="outline" 
                          className="bg-slate-50 text-[10px] text-slate-650 border-slate-200 px-2 py-0.5 flex items-center gap-1 font-bold"
                        >
                          {getAmenitiesIcons(am)}
                          {am}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Scheduled slots for today list */}
                  <div className="space-y-2">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold block">Reserve Schedule Today</span>
                    
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {bookingsForRoom.length === 0 ? (
                        <div className="p-3 text-center border border-dashed border-slate-200 rounded-lg text-[10px] text-slate-500 font-semibold">
                          No reservations today. Room open.
                        </div>
                      ) : (
                        bookingsForRoom.map((b) => (
                          <div 
                            key={b.id} 
                            className="p-2 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-between text-[11px]"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 glow-indigo" />
                              <span className="font-extrabold text-slate-800 truncate max-w-[120px]">{b.user_name}</span>
                            </div>
                            
                            <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-indigo-150 text-[9px] shrink-0 font-bold">
                              {new Date(b.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} - {new Date(b.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })}
                            </Badge>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </CardContent>

                <CardFooter className="py-3 bg-slate-50 border-t border-slate-150 justify-between text-[10px] text-slate-400 font-semibold select-none">
                  <span>Branch Hub Code: {selectedBranchId.toUpperCase()}</span>
                  <span className="flex items-center gap-1 text-emerald-600 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Bookable MVP
                  </span>
                </CardFooter>
              </Card>
            );
          })}
        </div>

      </main>
    </div>
  );
}
