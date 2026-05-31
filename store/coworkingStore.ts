import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  Branch, Floor, Seat, User, Booking, MeetingRoom, 
  RoomBooking, Visitor, Invoice, Ticket, Notification, SeatStatus, TicketStatus,
  UserRole, Tenant, SubscriptionPlan, Contract, ActivityLog
} from '../types';
import { 
  mockBranches, mockFloors, mockSeats, mockBookings, 
  mockMeetingRooms, mockRoomBookings, mockVisitors, mockInvoices, 
  mockTickets, mockNotifications, mockTenants, mockSubscriptionPlans,
  mockContracts, mockActivityLogs
} from '../utils/mockData';

interface CoworkingState {
  // Config
  isSupabaseActive: boolean;
  initialized: boolean;
  
  // Auth User
  currentUser: User | null;

  // Selected State
  selectedBranchId: string;
  selectedFloorId: string;

  // DB Collections
  branches: Branch[];
  floors: Floor[];
  seats: Seat[];
  bookings: Booking[];
  meetingRooms: MeetingRoom[];
  roomBookings: RoomBooking[];
  visitors: Visitor[];
  invoices: Invoice[];
  tickets: Ticket[];
  notifications: Notification[];

  // Tenancy & RBAC Collections
  selectedTenantId: string;
  currentRole: UserRole;
  tenants: Tenant[];
  subscriptionPlans: SubscriptionPlan[];
  contracts: Contract[];
  activityLogs: ActivityLog[];

  // Core Actions
  initializeStore: () => Promise<void>;
  setSelectedBranchId: (id: string) => void;
  setSelectedFloorId: (id: string) => void;
  
  // Seat Booking Actions
  bookSeat: (seatId: string, occupantName: string, type: 'hotdesk' | 'dedicated' | 'premium_suite', durationHours: number) => Promise<boolean>;
  cancelSeatBooking: (seatId: string) => Promise<boolean>;
  updateSeatStatus: (seatId: string, status: SeatStatus) => Promise<boolean>;
  
  // Room Booking Actions
  bookRoom: (roomId: string, userId: string, userName: string, startTime: string, endTime: string) => Promise<boolean>;
  cancelRoomBooking: (roomId: string) => Promise<boolean>;

  // Visitor Actions
  addVisitor: (visitor: Omit<Visitor, 'id' | 'status' | 'created_at'>) => Promise<void>;
  checkInVisitor: (visitorId: string) => Promise<void>;
  checkOutVisitor: (visitorId: string) => Promise<void>;

  // Billing Actions
  createInvoice: (invoice: Omit<Invoice, 'id' | 'issue_date' | 'created_at'>) => Promise<void>;
  payInvoice: (invoiceId: string) => Promise<void>;

  // Operations Tickets Actions
  createTicket: (ticket: Omit<Ticket, 'id' | 'created_at'>) => Promise<void>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  
  // Notification Actions
  markAllNotificationsRead: () => void;
  addNotification: (title: string, message: string) => void;

  // RBAC & Tenancy Actions
  switchTenant: (tenantId: string) => void;
  switchRole: (role: UserRole) => void;
  addActivityLog: (text: string, type: ActivityLog['type'], badge: string) => void;

  // Layout Editor Actions
  addSeatState: (seat: Seat) => Promise<boolean>;
  removeSeatState: (seatId: string) => Promise<boolean>;
  modifySeatState: (seatId: string, updates: Partial<Seat>) => Promise<boolean>;
  addRoomState: (room: MeetingRoom) => Promise<boolean>;
  removeRoomState: (roomId: string) => Promise<boolean>;
  modifyRoomState: (roomId: string, updates: Partial<MeetingRoom>) => Promise<boolean>;
  
  // Mobile layout state
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
}

const LOCAL_STORAGE_KEY = 'coworking_erp_mock_db';

export const useCoworkingStore = create<CoworkingState>((set, get) => ({
  isSupabaseActive: false,
  initialized: false,
  currentUser: {
    id: 'u_mgr',
    name: 'Alex Mercer',
    email: 'alex.mercer@cowork.space',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
  },
  selectedBranchId: 'b1', // Austin Downtown
  selectedFloorId: 'f1',  // Lobby & Hotdesks
  
  branches: [],
  floors: [],
  seats: [],
  bookings: [],
  meetingRooms: [],
  roomBookings: [],
  visitors: [],
  invoices: [],
  tickets: [],
  notifications: [],

  selectedTenantId: 't1',
  currentRole: 'super_admin',
  tenants: [],
  subscriptionPlans: [],
  contracts: [],
  activityLogs: [],
  mobileSidebarOpen: false,
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  initializeStore: async () => {
    if (get().initialized) return;

    if (isSupabaseConfigured) {
      try {
        set({ isSupabaseActive: true });
        // Real Supabase data fetching
        const [
          { data: branches },
          { data: floors },
          { data: seats },
          { data: bookings },
          { data: rooms },
          { data: roomBookings },
          { data: visitors },
          { data: invoices },
          { data: tickets }
        ] = await Promise.all([
          supabase.from('branches').select('*'),
          supabase.from('floors').select('*'),
          supabase.from('seats').select('*'),
          supabase.from('bookings').select('*'),
          supabase.from('meeting_rooms').select('*'),
          supabase.from('room_bookings').select('*'),
          supabase.from('visitors').select('*'),
          supabase.from('invoices').select('*'),
          supabase.from('tickets').select('*')
        ]);

        const activeBranches = (branches && branches.length > 0) ? branches : mockBranches;
        const activeFloors = (floors && floors.length > 0) ? floors : mockFloors;
        
        let newSelectedBranchId = get().selectedBranchId;
        if (!activeBranches.some(b => b.id === newSelectedBranchId) && activeBranches.length > 0) {
          newSelectedBranchId = activeBranches[0].id;
        }

        let newSelectedFloorId = get().selectedFloorId;
        const relevantFloors = activeFloors.filter(f => f.branch_id === newSelectedBranchId);
        if (!relevantFloors.some(f => f.id === newSelectedFloorId) && relevantFloors.length > 0) {
          newSelectedFloorId = relevantFloors[0].id;
        }

        set({
          branches: activeBranches,
          floors: activeFloors,
          seats: (seats && seats.length > 0) ? seats : mockSeats,
          bookings: (bookings && bookings.length > 0) ? bookings : mockBookings,
          meetingRooms: (rooms && rooms.length > 0) ? rooms : mockMeetingRooms,
          roomBookings: (roomBookings && roomBookings.length > 0) ? roomBookings : mockRoomBookings,
          visitors: (visitors && visitors.length > 0) ? visitors : mockVisitors,
          invoices: (invoices && invoices.length > 0) ? invoices : mockInvoices,
          tickets: (tickets && tickets.length > 0) ? tickets : mockTickets,
          notifications: mockNotifications,
          selectedBranchId: newSelectedBranchId,
          selectedFloorId: newSelectedFloorId,
          initialized: true
        });

        // Set up Realtime listener for seats & bookings, cleaning up any duplicate channels from double renders
        const existingChannel = supabase.channel('coworking-realtime');
        supabase.removeChannel(existingChannel).then(() => {
          supabase
            .channel('coworking-realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'seats' }, (payload) => {
              const updatedSeat = payload.new as Seat;
              set((state) => ({
                seats: state.seats.map((s) => s.id === updatedSeat.id ? { ...s, ...updatedSeat } : s)
              }));
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
              const newBooking = payload.new as Booking;
              if (payload.eventType === 'INSERT') {
                set((state) => ({ bookings: [newBooking, ...state.bookings] }));
              } else if (payload.eventType === 'UPDATE') {
                set((state) => ({
                  bookings: state.bookings.map((b) => b.id === newBooking.id ? newBooking : b)
                }));
              }
            })
            .subscribe();
        });

        return;
      } catch (err) {
        console.error('Supabase fetch failed, falling back to mock database', err);
      }
    }

    // High Fidelity Mock Fallback with LocalStorage persistence
    let savedState: any = null;
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        savedState = JSON.parse(stored);
      }
    } catch (e) {
      console.error('LocalStorage parsing failed', e);
    }

    const migrateAndAlignLobbySeats = (rawSeats: any[]): any[] => {
      const lobbyFloorId = '00000000-0000-0000-0000-000000000101';
      const defaultLobbySeats: any[] = [];
      const groups = [
        { start_x: 24.4, start_y: 36.5, name_prefix: 'Desk A' },
        { start_x: 31.5, start_y: 36.5, name_prefix: 'Desk B' },
        { start_x: 38.6, start_y: 36.5, name_prefix: 'Desk C' },
        { start_x: 24.4, start_y: 53.8, name_prefix: 'Desk D' },
        { start_x: 31.5, start_y: 53.8, name_prefix: 'Desk E' },
        { start_x: 38.6, start_y: 53.8, name_prefix: 'Desk F' }
      ];
      let seatIndex = 1;
      groups.forEach((g, gIdx) => {
        const offsets = [
          { dx: 0, dy: 0, label: '1' },
          { dx: 3.0, dy: 0, label: '2' },
          { dx: 0, dy: 5.0, label: '3' },
          { dx: 3.0, dy: 5.0, label: '4' }
        ];
        offsets.forEach((offset, oIdx) => {
          const idSuffix = `${gIdx + 1}0${oIdx + 1}`;
          const name = `${g.name_prefix}${offset.label}`;
          const pos_x = g.start_x + offset.dx;
          const pos_y = g.start_y + offset.dy;
          const isOccupied = seatIndex % 5 === 0;
          const isReserved = seatIndex % 7 === 0;
          defaultLobbySeats.push({
            id: `00000000-0000-0000-0000-000000010${idSuffix}`,
            floor_id: lobbyFloorId,
            name: name,
            status: isOccupied ? 'occupied' : isReserved ? 'reserved' : 'available',
            pos_x: Number(pos_x.toFixed(1)),
            pos_y: Number(pos_y.toFixed(1)),
            type: 'hotdesk',
            hourly_rate: 15,
            occupant_name: isOccupied ? 'Aditi Sharma' : isReserved ? 'Sarah Jenkins' : undefined
          });
          seatIndex++;
        });
      });

      const nonLobbySeats = rawSeats.filter(s => s.floor_id !== lobbyFloorId);
      const existingLobbySeats = rawSeats.filter(s => s.floor_id === lobbyFloorId);

      const mergedLobbySeats = defaultLobbySeats.map(ds => {
        const match = existingLobbySeats.find(es => es.name.toLowerCase() === ds.name.toLowerCase() || es.id === ds.id);
        if (match) {
          return {
            ...ds,
            id: match.id,
            status: match.status,
            occupant_name: match.occupant_name,
            type: match.type || ds.type,
            hourly_rate: match.hourly_rate || ds.hourly_rate
          };
        }
        return ds;
      });

      const customLobbySeats = existingLobbySeats.filter(es => 
        !defaultLobbySeats.some(ds => ds.id === es.id || ds.name.toLowerCase() === es.name.toLowerCase())
      );

      return [...nonLobbySeats, ...mergedLobbySeats, ...customLobbySeats];
    };

    if (savedState) {
      // Merge static setup mock lists so new branches & floors are added if they were created after last save
      const mergedBranches = [
        ...(savedState.branches || []),
        ...mockBranches.filter((mb) => !(savedState.branches || []).some((sb: any) => sb.id === mb.id))
      ];
      const mergedFloors = [
        ...(savedState.floors || []),
        ...mockFloors.filter((mf) => !(savedState.floors || []).some((sf: any) => sf.id === mf.id))
      ];
      const rawSeats = [
        ...(savedState.seats || []),
        ...mockSeats.filter((ms) => !(savedState.seats || []).some((ss: any) => ss.id === ms.id))
      ];
      const mergedSeats = migrateAndAlignLobbySeats(rawSeats);

      set({
        branches: mergedBranches,
        floors: mergedFloors,
        seats: mergedSeats,
        bookings: savedState.bookings || mockBookings,
        meetingRooms: savedState.meetingRooms || mockMeetingRooms,
        roomBookings: savedState.roomBookings || mockRoomBookings,
        visitors: savedState.visitors || mockVisitors,
        invoices: savedState.invoices || mockInvoices,
        tickets: savedState.tickets || mockTickets,
        notifications: savedState.notifications || mockNotifications,
        selectedTenantId: savedState.selectedTenantId || 't1',
        currentRole: savedState.currentRole || 'super_admin',
        tenants: mockTenants, // Always take latest tenant mapping
        subscriptionPlans: savedState.subscriptionPlans || mockSubscriptionPlans,
        contracts: savedState.contracts || mockContracts,
        activityLogs: savedState.activityLogs || mockActivityLogs,
        initialized: true
      });
      
      // Auto-save the migrated seats list back to localStorage
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: mergedBranches,
        floors: mergedFloors,
        seats: mergedSeats,
        bookings: savedState.bookings || mockBookings,
        meetingRooms: savedState.meetingRooms || mockMeetingRooms,
        roomBookings: savedState.roomBookings || mockRoomBookings,
        visitors: savedState.visitors || mockVisitors,
        invoices: savedState.invoices || mockInvoices,
        tickets: savedState.tickets || mockTickets,
        notifications: savedState.notifications || mockNotifications,
        selectedTenantId: savedState.selectedTenantId || 't1',
        currentRole: savedState.currentRole || 'super_admin',
        tenants: mockTenants,
        subscriptionPlans: savedState.subscriptionPlans || mockSubscriptionPlans,
        contracts: savedState.contracts || mockContracts,
        activityLogs: savedState.activityLogs || mockActivityLogs
      }));
    } else {
      // First-time load with raw mocks
      const initialSeats = migrateAndAlignLobbySeats(mockSeats);
      set({
        branches: mockBranches,
        floors: mockFloors,
        seats: initialSeats,
        bookings: mockBookings,
        meetingRooms: mockMeetingRooms,
        roomBookings: mockRoomBookings,
        visitors: mockVisitors,
        invoices: mockInvoices,
        tickets: mockTickets,
        notifications: mockNotifications,
        selectedTenantId: 't1',
        currentRole: 'super_admin',
        tenants: mockTenants,
        subscriptionPlans: mockSubscriptionPlans,
        contracts: mockContracts,
        activityLogs: mockActivityLogs,
        initialized: true
      });
      // Save it immediately
      get().setSelectedBranchId('b1'); // trigger initial floor select
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: mockBranches,
        floors: mockFloors,
        seats: initialSeats,
        bookings: mockBookings,
        meetingRooms: mockMeetingRooms,
        roomBookings: mockRoomBookings,
        visitors: mockVisitors,
        invoices: mockInvoices,
        tickets: mockTickets,
        notifications: mockNotifications,
        selectedTenantId: 't1',
        currentRole: 'super_admin',
        tenants: mockTenants,
        subscriptionPlans: mockSubscriptionPlans,
        contracts: mockContracts,
        activityLogs: mockActivityLogs
      }));
    }

    // Lock Floor Manager (branch_manager) to Austin Downtown (b1) on initialization
    if (get().currentRole === 'branch_manager') {
      get().setSelectedBranchId('b1');
    }
  },

  setSelectedBranchId: (id) => {
    const relevantFloors = get().floors.filter(f => f.branch_id === id);
    const defaultFloorId = relevantFloors.length > 0 ? relevantFloors[0].id : '';
    set({ selectedBranchId: id, selectedFloorId: defaultFloorId });
  },

  setSelectedFloorId: (id) => {
    set({ selectedFloorId: id });
  },

  bookSeat: async (seatId, occupantName, type, durationHours) => {
    const state = get();
    const seat = state.seats.find(s => s.id === seatId);
    if (!seat || seat.status !== 'available') return false;

    const newBooking: Booking = {
      id: 'bk_' + Math.random().toString(36).substr(2, 9),
      seat_id: seatId,
      user_id: 'u_client_' + Math.random().toString(36).substr(2, 5),
      start_time: new Date().toISOString(),
      end_time: new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString(),
      status: 'active',
      total_price: seat.hourly_rate * durationHours,
      seat_name: seat.name,
      user_name: occupantName
    };

    const updatedSeats = state.seats.map(s => 
      s.id === seatId ? { ...s, status: 'occupied' as const, occupant_name: occupantName } : s
    );

    const updatedBookings = [newBooking, ...state.bookings];
    
    // Auto-generate invoice draft linked to this booking
    const invoiceId = 'inv_' + Math.random().toString(36).substr(2, 9);
    const newInvoice: Invoice = {
      id: invoiceId,
      client_id: newBooking.user_id,
      client_name: occupantName,
      client_email: occupantName.toLowerCase().replace(/\s+/g, '') + '@demo.co',
      amount: newBooking.total_price,
      status: 'pending',
      issue_date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      created_at: new Date().toISOString()
    };
    const updatedInvoices = [newInvoice, ...state.invoices];

    // Create professional notification
    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Seat Booked & Invoiced',
      message: `${seat.name} has been booked by ${occupantName}. Automated Invoice ${invoiceId.toUpperCase()} generated.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    // Centralized realtime activity log updates
    const newBookingLog: ActivityLog = {
      id: 'act_' + Math.random().toString(36).substr(2, 9),
      text: `${occupantName} reserved seat ${seat.name} successfully`,
      time: 'Just now',
      badge: 'Booking',
      type: 'booking'
    };
    const newInvoiceLog: ActivityLog = {
      id: 'act_' + Math.random().toString(36).substr(2, 9),
      text: `Invoice generated: ${invoiceId.toUpperCase()} for $${newInvoice.amount.toFixed(2)}`,
      time: 'Just now',
      badge: 'Billing',
      type: 'billing'
    };
    const updatedActivityLogs = [newBookingLog, newInvoiceLog, ...state.activityLogs].slice(0, 15);

    set({ 
      seats: updatedSeats,
      bookings: updatedBookings,
      invoices: updatedInvoices,
      notifications: updatedNotifications,
      activityLogs: updatedActivityLogs
    });

    // Sync to Supabase if active
    if (state.isSupabaseActive) {
      try {
        const bookingId = crypto.randomUUID();
        const { error: seatErr } = await supabase.from('seats').update({ status: 'occupied', occupant_name: occupantName }).eq('id', seatId);
        if (seatErr) throw seatErr;

        const { error: bookingErr } = await supabase.from('bookings').insert([{
          id: bookingId,
          seat_id: newBooking.seat_id,
          user_id: (newBooking.user_id && newBooking.user_id.startsWith('u_client_')) ? '00000000-0000-0000-0000-000000000901' : newBooking.user_id,
          start_time: newBooking.start_time,
          end_time: newBooking.end_time,
          status: newBooking.status
          // Omitted total_price to be 100% compatible with your original bookings table
        }]);
        if (bookingErr) throw bookingErr;
      } catch (err) {
        console.error('Supabase seat booking sync failed:', err);
        // Rollback local state so the UI stays in sync with the database
        set({
          seats: state.seats,
          bookings: state.bookings,
          invoices: state.invoices,
          notifications: state.notifications,
          activityLogs: state.activityLogs
        });
        return false; // Return false so the UI knows it failed and shows the toast
      }
    } else {
      // Sync Mock DB to LocalStorage
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: updatedSeats,
        bookings: updatedBookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: updatedInvoices,
        tickets: state.tickets,
        notifications: updatedNotifications,
        activityLogs: updatedActivityLogs
      }));
    }

    return true;
  },

  cancelSeatBooking: async (seatId) => {
    const state = get();
    const seat = state.seats.find(s => s.id === seatId);
    if (!seat || seat.status === 'available') return false;

    const occupant = seat.occupant_name || 'Guest';

    const updatedSeats = state.seats.map(s => 
      s.id === seatId ? { ...s, status: 'available' as const, occupant_name: undefined } : s
    );

    // Update active bookings for this seat
    const updatedBookings = state.bookings.map(b => 
      (b.seat_id === seatId && b.status === 'active') ? { ...b, status: 'completed' as const } : b
    );

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Booking Checked Out',
      message: `${seat.name} occupies by ${occupant} is now available.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    const newCheckOutLog: ActivityLog = {
      id: 'act_' + Math.random().toString(36).substr(2, 9),
      text: `${occupant} checked out of seat ${seat.name}`,
      time: 'Just now',
      badge: 'Checkout',
      type: 'booking'
    };
    const updatedActivityLogs = [newCheckOutLog, ...state.activityLogs].slice(0, 15);

    set({
      seats: updatedSeats,
      bookings: updatedBookings,
      notifications: updatedNotifications,
      activityLogs: updatedActivityLogs
    });

    if (state.isSupabaseActive) {
      try {
        const { error: seatErr } = await supabase.from('seats').update({ status: 'available', occupant_name: null }).eq('id', seatId);
        if (seatErr) throw seatErr;

        const { error: bookingErr } = await supabase.from('bookings').update({ status: 'completed' }).eq('seat_id', seatId).eq('status', 'active');
        if (bookingErr) throw bookingErr;
      } catch (err) {
        console.error('Supabase cancel booking sync failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: updatedSeats,
        bookings: updatedBookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updatedNotifications,
        activityLogs: updatedActivityLogs
      }));
    }

    return true;
  },

  updateSeatStatus: async (seatId, status) => {
    const state = get();
    const updatedSeats = state.seats.map(s => 
      s.id === seatId ? { ...s, status, occupant_name: status === 'available' ? undefined : s.occupant_name } : s
    );

    set({ seats: updatedSeats });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('seats').update({ status, occupant_name: status === 'available' ? null : undefined }).eq('id', seatId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase seat status update failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        ...state,
        seats: updatedSeats
      }));
    }
    return true;
  },

  bookRoom: async (roomId, userId, userName, startTime, endTime) => {
    const state = get();
    const room = state.meetingRooms.find(r => r.id === roomId);
    if (!room) return false;

    const newBooking: RoomBooking = {
      id: 'rb_' + Math.random().toString(36).substr(2, 9),
      room_id: roomId,
      user_id: userId,
      start_time: startTime,
      end_time: endTime,
      status: 'active',
      user_name: userName,
      room_name: room.name
    };

    const updatedRoomBookings = [newBooking, ...state.roomBookings];

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Meeting Room Reserved',
      message: `${room.name} has been booked for ${userName} on ${new Date(startTime).toLocaleDateString()}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      roomBookings: updatedRoomBookings,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('room_bookings').insert([{
          id: crypto.randomUUID(),
          room_id: newBooking.room_id,
          booked_by: '00000000-0000-0000-0000-000000000903', // Seeded User Diana Prince for FK reference (booked_by column in DB)
          start_time: newBooking.start_time,
          end_time: newBooking.end_time,
          status: newBooking.status
        }]);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase room booking failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: updatedRoomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
    return true;
  },

  cancelRoomBooking: async (roomId) => {
    const state = get();
    const room = state.meetingRooms.find(r => r.id === roomId);
    if (!room) return false;

    const updatedRoomBookings = state.roomBookings.map(rb => 
      (rb.room_id === roomId && rb.status === 'active') ? { ...rb, status: 'completed' as const } : rb
    );

    set({ roomBookings: updatedRoomBookings });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('room_bookings').update({ status: 'completed' }).eq('room_id', roomId).eq('status', 'active');
        if (error) throw error;
      } catch (err) {
        console.error('Supabase cancel room booking failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: updatedRoomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications
      }));
    }
    return true;
  },

  addVisitor: async (visitorData) => {
    const state = get();
    const newVisitor: Visitor = {
      ...visitorData,
      id: 'vis_' + Math.random().toString(36).substr(2, 9),
      branch_id: state.selectedBranchId,
      status: 'registered',
      created_at: new Date().toISOString()
    };

    const updatedVisitors = [newVisitor, ...state.visitors];

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'New Visitor Registered',
      message: `${newVisitor.name} is pre-registered to visit ${newVisitor.host_name || 'Host'}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      visitors: updatedVisitors,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('visitors').insert([{
          id: crypto.randomUUID(),
          tenant_id: '00000000-0000-0000-0000-0000000000a1', // Seeded Tenant WorkSphere
          host_id: '00000000-0000-0000-0000-000000000903', // Seeded User Diana Prince for FK
          name: visitorData.name,
          email: visitorData.email,
          phone: visitorData.phone || null,
          company: visitorData.company || null,
          purpose: visitorData.purpose || null,
          expected_arrival: visitorData.expected_arrival,
          status: 'registered'
        }]);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase add visitor failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: updatedVisitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
  },

  checkInVisitor: async (visitorId) => {
    const state = get();
    const visitor = state.visitors.find(v => v.id === visitorId);
    if (!visitor) return;

    const checkedInVisitor = {
      ...visitor,
      status: 'checked_in' as const,
      checked_in_time: new Date().toISOString()
    };

    const updatedVisitors = state.visitors.map(v => v.id === visitorId ? checkedInVisitor : v);

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Visitor Arrived & Checked In',
      message: `${visitor.name} has checked in for ${visitor.host_name || 'host'}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      visitors: updatedVisitors,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      await supabase.from('visitors').update({ status: 'checked_in', checked_in_time: checkedInVisitor.checked_in_time }).eq('id', visitorId);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: updatedVisitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
  },

  checkOutVisitor: async (visitorId) => {
    const state = get();
    const visitor = state.visitors.find(v => v.id === visitorId);
    if (!visitor) return;

    const checkedOutVisitor = {
      ...visitor,
      status: 'checked_out' as const,
      checked_out_time: new Date().toISOString()
    };

    const updatedVisitors = state.visitors.map(v => v.id === visitorId ? checkedOutVisitor : v);

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Visitor Checked Out',
      message: `${visitor.name} has departed from center.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      visitors: updatedVisitors,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      await supabase.from('visitors').update({ status: 'checked_out', checked_out_time: checkedOutVisitor.checked_out_time }).eq('id', visitorId);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: updatedVisitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
  },

  createInvoice: async (invoiceData) => {
    const state = get();
    const newInvoice: Invoice = {
      ...invoiceData,
      id: 'inv_' + Math.random().toString(36).substr(2, 9),
      issue_date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString()
    };

    const updatedInvoices = [newInvoice, ...state.invoices];

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Invoice Draft Generated',
      message: `Invoice ${newInvoice.id} for $${newInvoice.amount.toFixed(2)} sent to ${newInvoice.client_name}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      invoices: updatedInvoices,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('invoices').insert([{
          id: crypto.randomUUID(),
          client_id: '00000000-0000-0000-0000-000000000901', // Seeded User Sarah Jenkins
          amount: invoiceData.amount,
          tax_amount: invoiceData.tax_amount || 0.00,
          due_date: invoiceData.due_date,
          status: invoiceData.status || 'pending'
        }]);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase create invoice failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: updatedInvoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
  },

  payInvoice: async (invoiceId) => {
    const state = get();
    const invoice = state.invoices.find(i => i.id === invoiceId);
    if (!invoice) return;

    const updatedInvoices = state.invoices.map(i => 
      i.id === invoiceId ? { ...i, status: 'paid' as const } : i
    );

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Invoice Paid',
      message: `Invoice ${invoiceId} for $${invoice.amount.toFixed(2)} marked as Paid by ${invoice.client_name}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      invoices: updatedInvoices,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      await supabase.from('invoices').update({ status: 'paid' }).eq('id', invoiceId);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: updatedInvoices,
        tickets: state.tickets,
        notifications: updatedNotifications
      }));
    }
  },

  createTicket: async (ticketData) => {
    const state = get();
    const newTicket: Ticket = {
      ...ticketData,
      id: 'tk_' + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString()
    };

    const updatedTickets = [newTicket, ...state.tickets];

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Operational Ticket Logged',
      message: `New ticket: "${newTicket.title}" created for ${newTicket.branch_name || 'Branch'}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      tickets: updatedTickets,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('tickets').insert([{
          id: crypto.randomUUID(),
          branch_id: ticketData.branch_id,
          assigned_to: '00000000-0000-0000-0000-000000000999', // Alex Mercer
          title: ticketData.title,
          description: ticketData.description,
          priority: ticketData.priority,
          status: ticketData.status || 'open',
          created_by: '00000000-0000-0000-0000-000000000901' // Sarah Jenkins
        }]);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase create ticket failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: updatedTickets,
        notifications: updatedNotifications
      }));
    }
  },

  updateTicketStatus: async (ticketId, status) => {
    const state = get();
    const ticket = state.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const updatedTickets = state.tickets.map(t => 
      t.id === ticketId ? { ...t, status } : t
    );

    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title: 'Support Ticket Updated',
      message: `Ticket "${ticket.title}" status updated to ${status}.`,
      read: false,
      created_at: new Date().toISOString()
    };
    const updatedNotifications = [newNotif, ...state.notifications];

    set({
      tickets: updatedTickets,
      notifications: updatedNotifications
    });

    if (state.isSupabaseActive) {
      await supabase.from('tickets').update({ status }).eq('id', ticketId);
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: updatedTickets,
        notifications: updatedNotifications
      }));
    }
  },

  markAllNotificationsRead: () => {
    const state = get();
    const updatedNotifications = state.notifications.map(n => ({ ...n, read: true }));
    set({ notifications: updatedNotifications });

    if (!state.isSupabaseActive) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        ...state,
        notifications: updatedNotifications
      }));
    }
  },

  addNotification: (title, message) => {
    const state = get();
    const newNotif: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      user_id: 'current_user',
      title,
      message,
      read: false,
      created_at: new Date().toISOString()
    };
    const updated = [newNotif, ...state.notifications];
    set({ notifications: updated });
    
    if (!state.isSupabaseActive) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: updated,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
  },

  switchTenant: (tenantId) => {
    const state = get();
    const tenant = state.tenants.find(t => t.id === tenantId);
    if (!tenant) return;
    
    const newBranchId = tenant.branches.length > 0 ? tenant.branches[0] : '';
    set({ selectedTenantId: tenantId });
    get().setSelectedBranchId(newBranchId);
    
    get().addActivityLog(`Switched Organization Workspace to ${tenant.name}`, 'system', 'Tenant');
    get().addNotification(`Organization Workspace Shifted`, `Active space environment now managed under ${tenant.name} subscription plan.`);
  },

  switchRole: (role) => {
    const state = get();
    set({ currentRole: role });
    
    const designation = 
      role === 'super_admin' ? 'Super Admin' : 
      role === 'branch_manager' ? 'Floor Manager' : 
      role === 'finance_manager' ? 'Finance Manager' : 'Workspace Customer';
      
    const updatedUser = {
      ...state.currentUser,
      id: 
        role === 'super_admin' ? 'u_mgr' : 
        role === 'branch_manager' ? 'u_bmgr' : 
        role === 'finance_manager' ? 'u_fmgr' : 'u_cust',
      name: 
        role === 'super_admin' ? 'Alex Mercer' : 
        role === 'branch_manager' ? 'Sarah Jenkins' : 
        role === 'finance_manager' ? 'Michael Chang' : 'Diana Prince',
      email: 
        role === 'super_admin' ? 'alex.mercer@cowork.space' : 
        role === 'branch_manager' ? 'sarah@jenkins.co' : 
        role === 'finance_manager' ? 'mchang@techflow.io' : 'diana@themyscira.com',
      avatar_url: 
        role === 'super_admin' ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' : 
        role === 'branch_manager' ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' : 
        role === 'finance_manager' ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' :
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    };
    set({ currentUser: updatedUser });
    
    if (role === 'branch_manager') {
      get().setSelectedBranchId('b1');
    }
    
    get().addActivityLog(`User session designated as ${designation}`, 'system', 'RBAC');
    get().addNotification(`Security Role Elevation`, `Permissions and routing updated to match ${designation} privileges.`);
  },

  addActivityLog: (text, type, badge) => {
    const state = get();
    const newLog: ActivityLog = {
      id: 'act_' + Math.random().toString(36).substr(2, 9),
      text,
      time: 'Just now',
      badge,
      type
    };
    const updated = [newLog, ...state.activityLogs].slice(0, 15);
    set({ activityLogs: updated });
    
    if (!state.isSupabaseActive) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: updated
      }));
    }
  },

  addSeatState: async (seat) => {
    const state = get();
    const updatedSeats = [...state.seats, seat];
    set({ seats: updatedSeats });
    
    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('seats').insert(seat);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase seat insert failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: updatedSeats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    get().addActivityLog(`Added new desk ${seat.name} to layout`, 'system', 'Layout');
    return true;
  },

  removeSeatState: async (seatId) => {
    const state = get();
    const updatedSeats = state.seats.filter(s => s.id !== seatId);
    set({ seats: updatedSeats });
    
    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('seats').delete().eq('id', seatId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase seat delete failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: updatedSeats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    get().addActivityLog(`Removed desk from layout`, 'system', 'Layout');
    return true;
  },

  modifySeatState: async (seatId, updates) => {
    const state = get();
    const updatedSeats = state.seats.map(s => 
      s.id === seatId ? { ...s, ...updates } : s
    );
    set({ seats: updatedSeats });
    
    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('seats').update(updates).eq('id', seatId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase seat update failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: updatedSeats,
        bookings: state.bookings,
        meetingRooms: state.meetingRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    return true;
  },

  addRoomState: async (room) => {
    const state = get();
    const updatedRooms = [...state.meetingRooms, room];
    set({ meetingRooms: updatedRooms });
    
    if (state.isSupabaseActive) {
      try {
        const dbRoom = { ...room, amenities: JSON.stringify(room.amenities) };
        const { error } = await supabase.from('meeting_rooms').insert(dbRoom);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase meeting room insert failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: updatedRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    get().addActivityLog(`Added new room ${room.name} to layout`, 'system', 'Layout');
    return true;
  },

  removeRoomState: async (roomId) => {
    const state = get();
    const updatedRooms = state.meetingRooms.filter(r => r.id !== roomId);
    set({ meetingRooms: updatedRooms });
    
    if (state.isSupabaseActive) {
      try {
        const { error } = await supabase.from('meeting_rooms').delete().eq('id', roomId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase meeting room delete failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: updatedRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    get().addActivityLog(`Removed room from layout`, 'system', 'Layout');
    return true;
  },

  modifyRoomState: async (roomId, updates) => {
    const state = get();
    const updatedRooms = state.meetingRooms.map(r => 
      r.id === roomId ? { ...r, ...updates } : r
    );
    set({ meetingRooms: updatedRooms });
    
    if (state.isSupabaseActive) {
      try {
        const dbUpdates = { ...updates };
        if (updates.amenities) {
          dbUpdates.amenities = JSON.stringify(updates.amenities) as any;
        }
        const { error } = await supabase.from('meeting_rooms').update(dbUpdates).eq('id', roomId);
        if (error) throw error;
      } catch (err) {
        console.error('Supabase meeting room update failed:', err);
      }
    } else {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
        branches: state.branches,
        floors: state.floors,
        seats: state.seats,
        bookings: state.bookings,
        meetingRooms: updatedRooms,
        roomBookings: state.roomBookings,
        visitors: state.visitors,
        invoices: state.invoices,
        tickets: state.tickets,
        notifications: state.notifications,
        selectedTenantId: state.selectedTenantId,
        currentRole: state.currentRole,
        tenants: state.tenants,
        subscriptionPlans: state.subscriptionPlans,
        contracts: state.contracts,
        activityLogs: state.activityLogs
      }));
    }
    return true;
  }
}));
