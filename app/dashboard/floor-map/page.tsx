'use client';

import React, { useState, useEffect } from 'react';
import { useCoworkingStore } from '@/store/coworkingStore';
import Header from '@/components/dashboard/Header';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, 
  SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { 
  Layers, Sparkles, User, Info, 
  Clock, CheckCircle2, AlertTriangle, ShieldCheck, ChevronLeft, ChevronRight, Calendar, Plus, Minus
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { SeatStatus, SeatType, Seat } from '@/types';

// ==========================================
// MOCK DATA FOR 3 DISTINCT LAYOUTS
// ==========================================

// Layout 1: Lobby & Open Space (Ground Floor / Lobby)
const mockRoomsLobby = [
  { id: 'boardroom', name: 'Boardroom', type: 'room', capacity: 12, hourly_rate: 75, status: 'available', pos_x: 292, pos_y: 70 },
  { id: 'podcast', name: 'Work & Collaboration Studio', type: 'room', capacity: 8, hourly_rate: 45, status: 'reserved', occupant_name: 'TechFlow Team', pos_x: 555, pos_y: 212 },
  { id: 'classroom', name: 'Classroom', type: 'room', capacity: 15, hourly_rate: 60, status: 'occupied', occupant_name: 'Growth Academy', pos_x: 727, pos_y: 212 },
  { id: 'lobby_washroom', name: 'Lobby Washrooms & WC', type: 'room', capacity: 4, hourly_rate: 0, status: 'available', pos_x: 260, pos_y: 250 },
  { id: 'lobby_lounge', name: 'WorkSphere Café & Espresso Lounge', type: 'room', capacity: 20, hourly_rate: 0, status: 'available', pos_x: 195, pos_y: 400 }
];

const mockOfficesLobby = [
  { id: 'office_1', name: 'Premium Office', type: 'office', capacity: 8, hourly_rate: 120, status: 'reserved', occupant_name: 'Stark Industries', pos_x: 120, pos_y: 305 },
];

// Layout 2: Premium Suites & Executive Offices (f2 / Level 2)
const mockRoomsSuites = [
  { id: 'exec_boardroom', name: 'Executive Boardroom', type: 'room', capacity: 16, hourly_rate: 100, status: 'available', pos_x: 425, pos_y: 325 },
  { id: 'vip_lounge', name: 'VIP Lounge', type: 'room', capacity: 8, hourly_rate: 55, status: 'available', pos_x: 425, pos_y: 110 },
  { id: 'suites_washroom', name: 'Executive Washrooms & WC', type: 'room', capacity: 4, hourly_rate: 0, status: 'available', pos_x: 90, pos_y: 235 }
];

const mockOfficesSuites = [
  { id: 's201', name: 'Suite 201', type: 'office', capacity: 6, hourly_rate: 80, status: 'occupied', occupant_name: 'Diana Prince', pos_x: 15, pos_y: 25 },
  { id: 's202', name: 'Suite 202', type: 'office', capacity: 6, hourly_rate: 80, status: 'available', pos_x: 40, pos_y: 25 },
  { id: 's203', name: 'Suite 203', type: 'office', capacity: 8, hourly_rate: 85, status: 'occupied', occupant_name: 'Stark Industries', pos_x: 65, pos_y: 25 },
  { id: 's204', name: 'Suite 204', type: 'office', capacity: 8, hourly_rate: 90, status: 'available', pos_x: 85, pos_y: 25 },
  { id: 's205', name: 'Suite C1', type: 'office', capacity: 4, hourly_rate: 30, status: 'available', pos_x: 25, pos_y: 70 },
  { id: 's206', name: 'Suite C2', type: 'office', capacity: 4, hourly_rate: 30, status: 'occupied', occupant_name: 'Marcus Aurelius', pos_x: 50, pos_y: 70 },
  { id: 's207', name: 'Suite C3', type: 'office', capacity: 4, hourly_rate: 30, status: 'available', pos_x: 75, pos_y: 70 }
];

// Layout 3: SV Tech & Podcast Creative Hub (f3 / SV Main Floor)
const mockRoomsTech = [
  { id: 'maker_lab', name: 'Hardware Maker Lab & Classroom', type: 'room', capacity: 10, hourly_rate: 85, status: 'available', pos_x: 240, pos_y: 350 },
  { id: 'pitch_arena', name: 'Pitch Event Arena Boardroom', type: 'room', capacity: 30, hourly_rate: 120, status: 'available', pos_x: 600, pos_y: 350 },
  { id: 'tech_washroom', name: 'Tech Corridor Washrooms & WC', type: 'room', capacity: 4, hourly_rate: 0, status: 'available', pos_x: 90, pos_y: 235 },
  { id: 'tech_lounge', name: 'Collaborative Lounge Bench', type: 'room', capacity: 12, hourly_rate: 0, status: 'available', pos_x: 460, pos_y: 275 }
];

const mockOfficesTech = [
  { id: 's305', name: 'Bay Studio A', type: 'office', capacity: 8, hourly_rate: 75, status: 'occupied', occupant_name: 'Y-Combinator Inc.', pos_x: 25, pos_y: 65 },
  { id: 's306', name: 'Bay Studio B', type: 'office', capacity: 8, hourly_rate: 75, status: 'available', pos_x: 65, pos_y: 65 }
];


export default function FloorMapPage() {
  const {
    selectedBranchId,
    branches,
    floors,
    seats,
    selectedFloorId,
    setSelectedFloorId,
    bookSeat,
    cancelSeatBooking,
    updateSeatStatus,
    meetingRooms,
    roomBookings,
    bookRoom,
    cancelRoomBooking
  } = useCoworkingStore();

  const selectedBranch = branches.find(b => b.id === selectedBranchId);
  const branchFloors = floors.filter(f => f.branch_id === selectedBranchId);

  // Extract floor level dynamically to map to layout images
  const selectedFloor = floors.find(f => f.id === selectedFloorId);
  const floorLevel = selectedFloor ? (selectedFloor.level || 1) : 1;

  const getFloorLayoutImageUrl = (level: number): string => {
    switch (level) {
      case 2: return '/floor-maps/layout-2.png';
      case 3: return '/floor-maps/layout-3.png';
      case 4: return '/floor-maps/layout-4.png';
      default: return '/floor-maps/layout-1.png';
    }
  };

  // Active View mode mimicking the four design screens: 'desks', 'rooms', 'offices', 'occupancy'
  const [activeView, setActiveView] = useState<'desks' | 'rooms' | 'offices' | 'occupancy'>('desks');

  // Filter and Search States
  const [selectedDeskType, setSelectedDeskType] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Local mutable state for Meeting Rooms and Private Offices across layouts
  const [roomsLobbyList, setRoomsLobbyList] = useState(mockRoomsLobby);
  const [officesLobbyList, setOfficesLobbyList] = useState(mockOfficesLobby);

  const [roomsSuitesList, setRoomsSuitesList] = useState(mockRoomsSuites);
  const [officesSuitesList, setOfficesSuitesList] = useState(mockOfficesSuites);

  const [roomsTechList, setRoomsTechList] = useState(mockRoomsTech);
  const [officesTechList, setOfficesTechList] = useState(mockOfficesTech);

  const [roomsExecList, setRoomsExecList] = useState([
    { id: 'grand_levine_boardroom', name: 'Grand Levine Boardroom', type: 'room', capacity: 16, hourly_rate: 100, status: 'available', pos_x: 320, pos_y: 70 },
    { id: 'work_collab_studio_f4', name: 'Work & Collaboration Studio', type: 'room', capacity: 12, hourly_rate: 50, status: 'available', pos_x: 180, pos_y: 385 },
    { id: 'grand_reception_f4', name: 'Grand Reception Hall & Lounge', type: 'room', capacity: 20, hourly_rate: 65, status: 'available', pos_x: 180, pos_y: 195 },
    { id: 'zen_wellness_f4', name: 'Zen Wellness Terrace & Relaxation', type: 'room', capacity: 10, hourly_rate: 55, status: 'available', pos_x: 740, pos_y: 250 },
    { id: 'garden_passage_f4', name: 'Garden Passage', type: 'room', capacity: 8, hourly_rate: 40, status: 'available', pos_x: 480, pos_y: 195 },
    { id: 'exec_washroom', name: 'Executive Penthouse Washrooms & WC', type: 'room', capacity: 4, hourly_rate: 0, status: 'available', pos_x: 740, pos_y: 160 }
  ]);

  const [officesExecList, setOfficesExecList] = useState([
    { id: 'premium_office_1', name: 'Premium Office 1', type: 'office', capacity: 6, hourly_rate: 90, status: 'available', pos_x: 490, pos_y: 50 },
    { id: 'premium_focus_office_2', name: 'Premium Focus Office 2', type: 'office', capacity: 6, hourly_rate: 90, status: 'available', pos_x: 600, pos_y: 50 }
  ]);

  // Synchronise dynamic rooms and offices lists with database/store state
  useEffect(() => {
    const branchCode = getBranchCode(selectedBranchId);
    
    // Sync Lobby Rooms
    setRoomsLobbyList(prev => prev.map(room => {
      const uuid = getRoomId(room.id);
      const storeRoom = meetingRooms.find(r => r.id === uuid);
      const isBooked = roomBookings.some(rb => rb.room_id === uuid && rb.status === 'active');
      const activeBooking = roomBookings.find(rb => rb.room_id === uuid && rb.status === 'active');
      return {
        ...room,
        id: uuid,
        name: storeRoom?.name || room.name,
        hourly_rate: storeRoom?.hourly_rate !== undefined ? Number(storeRoom.hourly_rate) : room.hourly_rate,
        status: isBooked ? 'occupied' as const : 'available' as const,
        occupant_name: activeBooking?.user_name || ''
      };
    }));

    // Sync Lobby Offices
    setOfficesLobbyList(prev => prev.map(office => {
      const uuid = getOfficeId(office.id);
      const storeSeat = seats.find(s => s.id === uuid);
      return {
        ...office,
        id: uuid,
        status: storeSeat ? (storeSeat.status === 'occupied' || storeSeat.status === 'reserved' ? 'reserved' as const : 'available' as const) : office.status,
        occupant_name: storeSeat?.occupant_name || ''
      };
    }));

    // Sync Suites Rooms (Level 2)
    setRoomsSuitesList(prev => prev.map(room => {
      const uuid = getRoomId(room.id);
      const storeRoom = meetingRooms.find(r => r.id === uuid);
      const isBooked = roomBookings.some(rb => rb.room_id === uuid && rb.status === 'active');
      const activeBooking = roomBookings.find(rb => rb.room_id === uuid && rb.status === 'active');
      return {
        ...room,
        id: uuid,
        name: storeRoom?.name || room.name,
        hourly_rate: storeRoom?.hourly_rate !== undefined ? Number(storeRoom.hourly_rate) : room.hourly_rate,
        status: isBooked ? 'occupied' as const : 'available' as const,
        occupant_name: activeBooking?.user_name || ''
      };
    }));

    // Sync Suites Offices (Level 2)
    setOfficesSuitesList(prev => prev.map(office => {
      const uuid = getOfficeId(office.id);
      const storeSeat = seats.find(s => s.id === uuid);
      return {
        ...office,
        id: uuid,
        status: storeSeat ? (storeSeat.status === 'occupied' || storeSeat.status === 'reserved' ? 'reserved' as const : 'available' as const) : office.status,
        occupant_name: storeSeat?.occupant_name || ''
      };
    }));

    // Sync Tech Rooms (Level 3)
    setRoomsTechList(prev => prev.map(room => {
      const uuid = getRoomId(room.id);
      const storeRoom = meetingRooms.find(r => r.id === uuid);
      const isBooked = roomBookings.some(rb => rb.room_id === uuid && rb.status === 'active');
      const activeBooking = roomBookings.find(rb => rb.room_id === uuid && rb.status === 'active');
      return {
        ...room,
        id: uuid,
        name: storeRoom?.name || room.name,
        hourly_rate: storeRoom?.hourly_rate !== undefined ? Number(storeRoom.hourly_rate) : room.hourly_rate,
        status: isBooked ? 'occupied' as const : 'available' as const,
        occupant_name: activeBooking?.user_name || ''
      };
    }));

    // Sync Tech Offices (Level 3)
    setOfficesTechList(prev => prev.map(office => {
      const uuid = getOfficeId(office.id);
      const storeSeat = seats.find(s => s.id === uuid);
      return {
        ...office,
        id: uuid,
        status: storeSeat ? (storeSeat.status === 'occupied' || storeSeat.status === 'reserved' ? 'reserved' as const : 'available' as const) : office.status,
        occupant_name: storeSeat?.occupant_name || ''
      };
    }));

    // Sync Exec Rooms (Level 4)
    setRoomsExecList(prev => prev.map(room => {
      const uuid = getRoomId(room.id);
      const storeRoom = meetingRooms.find(r => r.id === uuid);
      const isBooked = roomBookings.some(rb => rb.room_id === uuid && rb.status === 'active');
      const activeBooking = roomBookings.find(rb => rb.room_id === uuid && rb.status === 'active');
      return {
        ...room,
        id: uuid,
        name: storeRoom?.name || room.name,
        hourly_rate: storeRoom?.hourly_rate !== undefined ? Number(storeRoom.hourly_rate) : room.hourly_rate,
        status: isBooked ? 'occupied' as const : 'available' as const,
        occupant_name: activeBooking?.user_name || ''
      };
    }));

    // Sync Exec Offices (Level 4)
    setOfficesExecList(prev => prev.map(office => {
      const uuid = getOfficeId(office.id);
      const storeSeat = seats.find(s => s.id === uuid);
      return {
        ...office,
        id: uuid,
        status: storeSeat ? (storeSeat.status === 'occupied' || storeSeat.status === 'reserved' ? 'reserved' as const : 'available' as const) : office.status,
        occupant_name: storeSeat?.occupant_name || ''
      };
    }));
  }, [selectedBranchId, selectedFloorId, seats, meetingRooms, roomBookings]);

  // Local Booking Form State (Bottom Panel)
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [bookingUser, setBookingUser] = useState<string>('Aditi Sharma');
  
  // Date State fully wired to date controls
  const [activeDate, setActiveDate] = useState<Date>(new Date(2026, 4, 24)); // May 24, 2026
  const [bookingTime, setArrivalTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('18:00');
  
  const [isSubmitLoading, setIsSubmitLoading] = useState<boolean>(false);
  const [seatCount, setSeatCount] = useState<number>(1);

  // Synchronise form dates with activeDate
  const bookingDateStr = activeDate.toISOString().split('T')[0];

  // Auto-select first floor if not set
  useEffect(() => {
    if (branchFloors.length > 0) {
      const match = branchFloors.find(f => f.id === selectedFloorId);
      if (!match) {
        setSelectedFloorId(branchFloors[0].id);
      }
    }
  }, [selectedBranchId, branchFloors, selectedFloorId, setSelectedFloorId]);

  // Wired activeDate navigation handlers
  const handlePrevDate = () => {
    const newDate = new Date(activeDate);
    newDate.setDate(newDate.getDate() - 1);
    setActiveDate(newDate);
  };

  const handleNextDate = () => {
    const newDate = new Date(activeDate);
    newDate.setDate(newDate.getDate() + 1);
    setActiveDate(newDate);
  };

  const handleTodayDate = () => {
    setActiveDate(new Date(2026, 4, 24));
  };

  const getBranchCode = (branchId: string): string => {
    if (branchId.length > 5) {
      const parts = branchId.split('-');
      const lastPart = parts[parts.length - 1];
      return lastPart.charAt(lastPart.length - 3);
    }
    return branchId.replace('b', '');
  };

  const getFloorLevel = (floorId: string): number => {
    if (floorId.includes('-')) {
      const parts = floorId.split('-');
      const lastPart = parts[parts.length - 1];
      return parseInt(lastPart.charAt(lastPart.length - 1)) || 1;
    }
    const floor = floors.find(f => f.id === floorId);
    return floor ? (floor.level || 1) : 1;
  };

  const getRoomId = (label: string): string => {
    const branchCode = getBranchCode(selectedBranchId);
    const roomIndexMap: Record<string, string> = {
      // Level 1
      'boardroom': '01',
      'podcast': '02',
      'classroom': '03',
      'lobby_washroom': '04',
      'lobby_lounge': '05',
      // Level 2
      'exec_boardroom': '06',
      'vip_lounge': '07',
      'suites_washroom': '08',
      // Level 3
      'maker_lab': '09',
      'pitch_arena': '10',
      'tech_washroom': '11',
      'tech_lounge': '12',
      // Level 4
      'grand_levine_boardroom': '13',
      'work_collab_studio_f4': '14',
      'grand_reception_f4': '15',
      'zen_wellness_f4': '16',
      'garden_passage_f4': '17',
      'exec_washroom': '18'
    };
    const idx = roomIndexMap[label];
    if (idx) {
      return `00000000-0000-0000-0000-000000000${branchCode}${idx}`;
    }
    return label;
  };

  const getOfficeId = (label: string): string => {
    const branchCode = getBranchCode(selectedBranchId);
    const officeIndexMap: Record<string, string> = {
      // Level 1
      'office_1': '0108',
      // Level 2
      's201': '0201',
      's202': '0202',
      's203': '0203',
      's204': '0204',
      's205': '0205',
      's206': '0206',
      's207': '0207',
      // Level 3
      's305': '0305',
      's306': '0306',
      // Level 4
      'premium_office_1': '0407',
      'premium_focus_office_2': '0408'
    };
    const suffix = officeIndexMap[label];
    if (suffix) {
      return `00000000-0000-0000-0000-0000000${branchCode}${suffix}`;
    }
    return label;
  };

  // Dynamic helper to map floor ID to layout type: 'lobby' (Layout 1), 'suites' (Layout 2), 'tech' (Layout 3)
  const getFloorLayoutType = (floorId: string): 'lobby' | 'suites' | 'tech' | 'executive' => {
    const level = getFloorLevel(floorId);
    if (level === 2) return 'suites';
    if (level === 3) return 'tech';
    if (level === 4) return 'executive';
    return 'lobby';
  };

  // Get active seats list depending on selectedFloorId
  const getActiveFloorSeats = (): Seat[] => {
    const storeSeats = seats.filter(s => s.floor_id === selectedFloorId);
    if (storeSeats.length > 0) {
      return storeSeats;
    }

    const branchCode = getBranchCode(selectedBranchId);
    const level = getFloorLevel(selectedFloorId);

    if (level === 2) {
      return [
        { id: `00000000-0000-0000-0000-0000000${branchCode}0201`, floor_id: selectedFloorId, name: 'Suite 201', status: 'occupied', pos_x: 15.0, pos_y: 25.0, type: 'premium_suite', hourly_rate: 80, occupant_name: 'Diana Prince' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0202`, floor_id: selectedFloorId, name: 'Suite 202', status: 'available', pos_x: 40.0, pos_y: 25.0, type: 'premium_suite', hourly_rate: 80 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0203`, floor_id: selectedFloorId, name: 'Suite 203', status: 'occupied', pos_x: 65.0, pos_y: 25.0, type: 'premium_suite', hourly_rate: 85, occupant_name: 'Stark Industries' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0204`, floor_id: selectedFloorId, name: 'Suite 204 (Classroom)', status: 'available', pos_x: 85.0, pos_y: 25.0, type: 'premium_suite', hourly_rate: 90 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0205`, floor_id: selectedFloorId, name: 'Desk C1', status: 'available', pos_x: 25.0, pos_y: 70.0, type: 'hotdesk', hourly_rate: 30 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0206`, floor_id: selectedFloorId, name: 'Desk C2', status: 'occupied', pos_x: 50.0, pos_y: 70.0, type: 'dedicated', hourly_rate: 30, occupant_name: 'Marcus Aurelius' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0207`, floor_id: selectedFloorId, name: 'Desk C3', status: 'available', pos_x: 75.0, pos_y: 70.0, type: 'dedicated', hourly_rate: 30 }
      ];
    }
    if (level === 3) {
      return [
        { id: `00000000-0000-0000-0000-0000000${branchCode}0301`, floor_id: selectedFloorId, name: 'Desk A1', status: 'occupied', pos_x: 18.0, pos_y: 25.0, type: 'hotdesk', hourly_rate: 18, occupant_name: 'Alex Rivera' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0302`, floor_id: selectedFloorId, name: 'Desk A2', status: 'available', pos_x: 38.0, pos_y: 25.0, type: 'hotdesk', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0303`, floor_id: selectedFloorId, name: 'Desk A3', status: 'occupied', pos_x: 58.0, pos_y: 25.0, type: 'dedicated', hourly_rate: 18, occupant_name: 'Jessica Alba' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0304`, floor_id: selectedFloorId, name: 'Desk A4', status: 'available', pos_x: 78.0, pos_y: 25.0, type: 'dedicated', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0305`, floor_id: selectedFloorId, name: 'Bay Studio A', status: 'occupied', pos_x: 25.0, pos_y: 65.0, type: 'premium_suite', hourly_rate: 75, occupant_name: 'Y-Combinator Inc.' },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0306`, floor_id: selectedFloorId, name: 'Bay Studio B', status: 'available', pos_x: 65.0, pos_y: 65.0, type: 'premium_suite', hourly_rate: 75 }
      ];
    }
    if (level === 4) {
      return [
        { id: `00000000-0000-0000-0000-0000000${branchCode}0401`, floor_id: selectedFloorId, name: 'Desk A1', status: 'available', pos_x: 42.5, pos_y: 75.0, type: 'hotdesk', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0402`, floor_id: selectedFloorId, name: 'Desk A2', status: 'available', pos_x: 47.5, pos_y: 75.0, type: 'hotdesk', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0403`, floor_id: selectedFloorId, name: 'Desk A3', status: 'available', pos_x: 52.5, pos_y: 75.0, type: 'hotdesk', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0404`, floor_id: selectedFloorId, name: 'Desk A4', status: 'available', pos_x: 57.5, pos_y: 75.0, type: 'hotdesk', hourly_rate: 18 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0405`, floor_id: selectedFloorId, name: 'Desk A', status: 'available', pos_x: 71.5, pos_y: 83.6, type: 'dedicated', hourly_rate: 25 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0406`, floor_id: selectedFloorId, name: 'Desk B', status: 'available', pos_x: 78.5, pos_y: 83.6, type: 'dedicated', hourly_rate: 25 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0407`, floor_id: selectedFloorId, name: 'Premium Office 1', status: 'available', pos_x: 49.0, pos_y: 5.0, type: 'premium_suite', hourly_rate: 90 },
        { id: `00000000-0000-0000-0000-0000000${branchCode}0408`, floor_id: selectedFloorId, name: 'Premium Focus Office 2', status: 'available', pos_x: 60.0, pos_y: 5.0, type: 'premium_suite', hourly_rate: 90 }
      ];
    }
    // Default Level 1
    return [
      { id: `00000000-0000-0000-0000-0000000${branchCode}0101`, floor_id: selectedFloorId, name: 'Desk A1', status: 'available', pos_x: 44.1, pos_y: 17.3, type: 'hotdesk', hourly_rate: 15 },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0102`, floor_id: selectedFloorId, name: 'Desk A2', status: 'occupied', pos_x: 51.7, pos_y: 17.3, type: 'hotdesk', hourly_rate: 15, occupant_name: 'Sarah Jenkins' },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0103`, floor_id: selectedFloorId, name: 'Desk A3', status: 'available', pos_x: 44.1, pos_y: 38.5, type: 'hotdesk', hourly_rate: 15 },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0104`, floor_id: selectedFloorId, name: 'Desk A4', status: 'occupied', pos_x: 51.7, pos_y: 38.5, type: 'hotdesk', hourly_rate: 15, occupant_name: 'Michael Chang' },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0105`, floor_id: selectedFloorId, name: 'Desk B1', status: 'occupied', pos_x: 40.5, pos_y: 83.6, type: 'dedicated', hourly_rate: 25, occupant_name: 'Diana Prince' },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0106`, floor_id: selectedFloorId, name: 'Desk B2', status: 'available', pos_x: 51.5, pos_y: 83.6, type: 'dedicated', hourly_rate: 25 },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0107`, floor_id: selectedFloorId, name: 'Lounge Node', status: 'available', pos_x: 64.1, pos_y: 83.6, type: 'dedicated', hourly_rate: 20 },
      { id: `00000000-0000-0000-0000-0000000${branchCode}0108`, floor_id: selectedFloorId, name: 'Premium Office', status: 'occupied', pos_x: 12.0, pos_y: 30.5, type: 'premium_suite', hourly_rate: 120, occupant_name: 'Stark Industries' }
    ];
  };

  const currentFloorSeats = getActiveFloorSeats();

  // Filter seats based on dynamic panel settings
  const filteredSeats = currentFloorSeats.filter(seat => {
    const matchesType = selectedDeskType === 'all' || 
      (selectedDeskType === 'hotdesk' && seat.type === 'hotdesk') ||
      (selectedDeskType === 'dedicated' && seat.type === 'dedicated');

    let matchesAvailability = true;
    if (selectedAvailability === 'available') {
      matchesAvailability = seat.status === 'available';
    } else if (selectedAvailability === 'selected') {
      matchesAvailability = seat.id === selectedSeatId;
    }

    const matchesSearch = seat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (seat.occupant_name && seat.occupant_name.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesType && matchesAvailability && matchesSearch;
  });

  // Dynamic selector to fetch lists based on the selected floor / branch
  const getActiveRoomsList = () => {
    if (getFloorLayoutType(selectedFloorId) === 'suites') return roomsSuitesList;
    if (getFloorLayoutType(selectedFloorId) === 'tech') return roomsTechList;
    if (getFloorLayoutType(selectedFloorId) === 'executive') return roomsExecList;
    return roomsLobbyList;
  };

  const getActiveOfficesList = () => {
    if (getFloorLayoutType(selectedFloorId) === 'suites') return officesSuitesList;
    if (getFloorLayoutType(selectedFloorId) === 'tech') return officesTechList;
    if (getFloorLayoutType(selectedFloorId) === 'executive') return officesExecList;
    return officesLobbyList;
  };

  const activeRooms = getActiveRoomsList();
  const activeOffices = getActiveOfficesList();

  // Unified selected entity details provider
  const getSelectedItemDetails = () => {
    if (!selectedSeatId) return null;
    
    const seat = currentFloorSeats.find(s => s.id === selectedSeatId);
    if (seat) return { ...seat, entityType: 'seat' as const };
    
    const room = activeRooms.find(r => r.id === selectedSeatId);
    if (room) return { ...room, entityType: 'room' as const };
    
    const office = activeOffices.find(o => o.id === selectedSeatId);
    if (office) return { ...office, entityType: 'office' as const };
    
    return null;
  };

  const selectedItem = getSelectedItemDetails();

  // Shading configurations matching uploaded images dynamically
  const getRoomOverlayProps = (roomId: string) => {
    const resolvedId = roomId.includes('-') ? roomId : (getRoomId(roomId) || getOfficeId(roomId));
    const isSelected = selectedSeatId === resolvedId;
    
    // Always keep boundaries invisible visually to respect image limits
    let fill = 'none';
    let stroke = 'none';
    let textColor = isSelected ? 'text-indigo-650 font-black' : 'text-slate-700 hover:text-indigo-500';
    let bgOpacity = 0;
    let strokeWidth = 0;

    return { fill, stroke, textColor, bgOpacity, strokeWidth };
  };

  const handleSeatClick = (id: string) => {
    const resolvedId = id.includes('-') ? id : (getOfficeId(id) || getRoomId(id));
    setSelectedSeatId(resolvedId === selectedSeatId ? null : resolvedId);
  };

  const handleBookingSubmit = async () => {
    if (!selectedSeatId || !selectedItem) return;

    if (selectedItem.status !== 'available') {
      toast.error('This resource is already occupied or assigned.');
      return;
    }

    setIsSubmitLoading(true);

    if (selectedItem.entityType === 'seat') {
      const success = await bookSeat(selectedSeatId, bookingUser, selectedItem.type || 'hotdesk', 8);
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Desk ${selectedItem.name} booked successfully for ${bookingUser}!`, {
          icon: <Sparkles className="w-5 h-5 text-emerald-500" />
        });
        setSelectedSeatId(null);
      } else {
        toast.error('Booking failed.');
      }
    } else if (selectedItem.entityType === 'room') {
      const dateStr = activeDate.toISOString().split('T')[0];
      const startTimeISO = `${dateStr}T${bookingTime}:00Z`;
      const endTimeISO = `${dateStr}T${endTime}:00Z`;
      
      const success = await bookRoom(
        selectedSeatId,
        '00000000-0000-0000-0000-000000000901', // Sarah Jenkins
        bookingUser,
        startTimeISO,
        endTimeISO
      );
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Meeting Room ${selectedItem.name} booked successfully for ${bookingUser}!`, {
          icon: <Sparkles className="w-5 h-5 text-emerald-500" />
        });
        setSelectedSeatId(null);
      } else {
        toast.error('Booking failed.');
      }
    } else if (selectedItem.entityType === 'office') {
      const success = await bookSeat(selectedSeatId, bookingUser, 'premium_suite', 8);
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Private Office ${selectedItem.name} assigned successfully to ${bookingUser}!`, {
          icon: <Sparkles className="w-5 h-5 text-emerald-500" />
        });
        setSelectedSeatId(null);
      } else {
        toast.error('Office assignment failed.');
      }
    }
  };

  const handleCheckoutSubmit = async () => {
    if (!selectedSeatId || !selectedItem) return;

    setIsSubmitLoading(true);

    if (selectedItem.entityType === 'seat') {
      const success = await cancelSeatBooking(selectedSeatId);
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Seat ${selectedItem.name} is now available.`);
        setSelectedSeatId(null);
      } else {
        toast.error('Failed to release seat.');
      }
    } else if (selectedItem.entityType === 'room') {
      const success = await cancelRoomBooking(selectedSeatId);
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Meeting Room ${selectedItem.name} released successfully.`);
        setSelectedSeatId(null);
      } else {
        toast.error('Failed to release room.');
      }
    } else if (selectedItem.entityType === 'office') {
      const success = await cancelSeatBooking(selectedSeatId);
      setIsSubmitLoading(false);
      if (success) {
        toast.success(`Private Office ${selectedItem.name} is now available.`);
        setSelectedSeatId(null);
      } else {
        toast.error('Failed to release office.');
      }
    }
  };

  // Compute utilization stats dynamically depending on selected floor
  const getDynamicStats = () => {
    const totalSeats = currentFloorSeats.length;
    const occupiedDesks = currentFloorSeats.filter(s => s.status === 'occupied' || s.status === 'reserved').length;
    const totalRooms = activeRooms.length;
    const availableRooms = activeRooms.filter(r => r.status === 'available').length;
    const totalOffices = activeOffices.length;
    const availableOffices = activeOffices.filter(o => o.status === 'available').length;

    return { totalSeats, occupiedDesks, totalRooms, availableRooms, totalOffices, availableOffices };
  };

  const { totalSeats, occupiedDesks, totalRooms, availableRooms, totalOffices, availableOffices } = getDynamicStats();

  return (
    <div className="flex-grow flex flex-col h-full overflow-hidden bg-slate-50">
      
      {/* Visual Page Header */}
      <Header title="Floor & Seat Availability Management" />

      {/* Subtitle branch location indicator */}
      <div className="px-6 py-2 bg-white border-b border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-650 animate-pulse" />
          <span className="font-semibold text-slate-700">{branchFloors.find(f => f.id === selectedFloorId)?.name || 'Ground Floor'}</span>
          <span className="text-slate-300">•</span>
          <span>Branch: {selectedBranch?.name || 'Austin Downtown'}</span>
          <span className="text-slate-300">•</span>
          <span className="hidden sm:inline">Address: {selectedBranch?.address || '701 Brazos St, Austin, TX 78701'}</span>
        </div>
        
        {/* Dynamic Interactive View Switcher matching all 4 inspiration screens */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 self-end">
          {(['desks', 'rooms', 'offices', 'occupancy'] as const).map((view) => (
            <button
              key={view}
              onClick={() => {
                setActiveView(view);
                setSelectedSeatId(null);
              }}
              className={cn(
                "px-3 py-1 text-[11px] font-bold rounded-md transition-all uppercase tracking-wider cursor-pointer",
                activeView === view
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              {view}
            </button>
          ))}
        </div>
      </div>
      
      <main className="flex-grow flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-4">
          <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row flex-wrap items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl font-extrabold text-slate-900 capitalize flex items-center gap-2">
                  <span className="w-2.5 h-6 rounded bg-indigo-600 inline-block" />
                  {activeView} ({getFloorLayoutType(selectedFloorId) === 'suites' ? 'Suites Layout' : getFloorLayoutType(selectedFloorId) === 'tech' ? 'Hacker Hub' : 'Lobby Layout'})
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 font-medium">
                  {activeView === 'desks' && 'Manage and book individual open-space desk seats and dedicated booths.'}
                  {activeView === 'rooms' && 'Book large boardrooms, classrooms, and creative studios in real time.'}
                  {activeView === 'offices' && 'Manage client onboarding and contract status of premium private suites.'}
                  {activeView === 'occupancy' && 'Live workspace heatmap and occupancy utilization analytics.'}
                </CardDescription>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                {/* Date Controls */}
                <div className="flex items-center bg-slate-105 px-2 py-0.5 rounded-lg border border-slate-200 gap-1.5 h-7.5 select-none text-[11px] font-bold text-slate-700">
                  <button onClick={handlePrevDate} className="p-0.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded cursor-pointer">
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={handleTodayDate} className="hover:text-indigo-650 transition-colors cursor-pointer">Today</button>
                  <button onClick={handleNextDate} className="p-0.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded cursor-pointer">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {/* Selected Date */}
                <div className="bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 rounded-lg border border-slate-200 flex items-center gap-1.5 h-7.5 select-none">
                  <span>{activeDate.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}</span>
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                </div>
                {/* Seat Controls */}
                {(activeView === 'desks' || activeView === 'offices') && (
                  <div className="flex items-center bg-slate-100 px-1 rounded-lg border border-slate-200 h-7.5 text-xs text-slate-700 font-bold select-none">
                    <span className="px-2">{seatCount} seat</span>
                    <button onClick={() => setSeatCount(c => Math.max(1, c - 1))} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                    <span className="text-slate-350">|</span>
                    <button onClick={() => setSeatCount(c => c + 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                  </div>
                )}
                <span className="bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 rounded-lg border border-slate-200 select-none">
                  {branchFloors.find(f => f.id === selectedFloorId)?.name || 'Ground Floor'}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-6 flex flex-col justify-center bg-slate-50/50">
              <div className="w-full max-w-[850px] aspect-[85/52] border-2 border-slate-300 bg-white rounded-xl relative shadow-md self-center overflow-hidden">
                <svg viewBox="0 0 850 520" className="w-full h-full select-none">
                  <defs>
                    <pattern id="blueprintGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="0.8" />
                      <circle cx="30" cy="30" r="0.8" fill="#e2e8f0" />
                    </pattern>
                    
                    {/* Shadow filter for realistic CAD depth */}
                    <filter id="deskShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#94a3b8" floodOpacity="0.25" />
                    </filter>
                  </defs>

                  {/* Grid base */}
                  <rect width="100%" height="100%" fill="url(#blueprintGrid)" />

                  {/* Architectural Floor Plan Blueprint Image Background */}
                  <image
                    href={getFloorLayoutImageUrl(floorLevel)}
                    x="0"
                    y="0"
                    width="850"
                    height="520"
                    opacity="0.92"
                  />

                  {/* =======================================================
                      LAYOUT DISPATCHER: RENDERS DISTINCT WALLS & OVERLAYS
                      ======================================================= */}

                  {getFloorLayoutType(selectedFloorId) === 'suites' ? (
                    // ==========================================
                    // LAYOUT 2: PREMIUM SUITES & EXECUTIVE ROOMS
                    // ==========================================
                    <>
                      {/* Corridors / Walkway Areas Layout 2 */}
                      <g opacity="0.8" display="none">
                        <rect x="200" y="180" width="440" height="100" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1" />
                        <text x="420" y="235" className="font-sans font-bold text-[7.5px] uppercase tracking-[0.25em] fill-slate-350 pointer-events-none select-none text-center" textAnchor="middle">
                          Suite Executive Gallery Walkway
                        </text>
                      </g>

                      {/* Executive Restrooms Suite [NEW] */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('suites_washroom'); }} className="cursor-pointer">
                        <rect x="30" y="180" width="120" height="100" fill={getRoomOverlayProps('suites_washroom').fill} fillOpacity={getRoomOverlayProps('suites_washroom').bgOpacity} stroke={getRoomOverlayProps('suites_washroom').stroke} strokeWidth={getRoomOverlayProps('suites_washroom').strokeWidth} />
                        <text x="90" y="235" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'suites_washroom' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Executive WC</text>
                        {/* Toilet symbols */}
                        <rect x="40" y="195" width="16" height="8" rx="1" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <ellipse cx="48" cy="209" rx="7" ry="8" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <rect x="100" y="195" width="16" height="8" rx="1" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <ellipse cx="108" cy="209" rx="7" ry="8" fill="none" stroke="#94a3b8" strokeWidth="1" />
                      </g>

                      {/* Main Elevator Entrance Indicator [NEW] */}
                      <g opacity="0.9" transform="translate(10, 200)" display="none">
                        <circle cx="15" cy="15" r="10" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1" />
                        <path d="M 10 15 L 20 15 M 17 11 L 21 15 L 17 19" fill="none" stroke="#0369a1" strokeWidth="1.5" />
                        <text x="32" y="19" className="font-sans font-black text-[7px] fill-indigo-955 uppercase tracking-widest">Level 2 Elevator Entry</text>
                      </g>

                      {/* Top & Bottom Exterior Glazing Windows [NEW] */}
                      <g opacity="0.8" display="none">
                        <rect x="80" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        
                        <rect x="80" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                      </g>

                      {/* Suite Overlays */}
                      <g onClick={() => { handleSeatClick('s201'); }} className="cursor-pointer">
                        <rect x="60" y="20" width="140" height="160" rx="4" fill={getRoomOverlayProps('s201').fill} fillOpacity={getRoomOverlayProps('s201').bgOpacity} stroke={getRoomOverlayProps('s201').stroke} strokeWidth={getRoomOverlayProps('s201').strokeWidth} />
                        <text x="130" y="38" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite 201</text>
                      </g>
                      <g onClick={() => { handleSeatClick('s202'); }} className="cursor-pointer">
                        <rect x="240" y="20" width="140" height="160" rx="4" fill={getRoomOverlayProps('s202').fill} fillOpacity={getRoomOverlayProps('s202').bgOpacity} stroke={getRoomOverlayProps('s202').stroke} strokeWidth={getRoomOverlayProps('s202').strokeWidth} />
                        <text x="310" y="38" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite 202</text>
                      </g>
                      <g onClick={() => { handleSeatClick('s203'); }} className="cursor-pointer">
                        <rect x="460" y="20" width="140" height="160" rx="4" fill={getRoomOverlayProps('s203').fill} fillOpacity={getRoomOverlayProps('s203').bgOpacity} stroke={getRoomOverlayProps('s203').stroke} strokeWidth={getRoomOverlayProps('s203').strokeWidth} />
                        <text x="530" y="38" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite 203</text>
                      </g>
                      <g onClick={() => { handleSeatClick('s204'); }} className="cursor-pointer">
                        <rect x="640" y="20" width="140" height="160" rx="4" fill={getRoomOverlayProps('s204').fill} fillOpacity={getRoomOverlayProps('s204').bgOpacity} stroke={getRoomOverlayProps('s204').stroke} strokeWidth={getRoomOverlayProps('s204').strokeWidth} />
                        <text x="710" y="38" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite 204</text>
                      </g>

                      {/* Lower Suites */}
                      <g onClick={() => { handleSeatClick('s205'); }} className="cursor-pointer">
                        <rect x="140" y="280" width="140" height="160" rx="4" fill={getRoomOverlayProps('s205').fill} fillOpacity={getRoomOverlayProps('s205').bgOpacity} stroke={getRoomOverlayProps('s205').stroke} strokeWidth={getRoomOverlayProps('s205').strokeWidth} />
                        <text x="210" y="298" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite C1</text>
                      </g>
                      <g onClick={() => { handleSeatClick('s206'); }} className="cursor-pointer">
                        <rect x="360" y="280" width="140" height="160" rx="4" fill={getRoomOverlayProps('s206').fill} fillOpacity={getRoomOverlayProps('s206').bgOpacity} stroke={getRoomOverlayProps('s206').stroke} strokeWidth={getRoomOverlayProps('s206').strokeWidth} />
                        <text x="430" y="298" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite C2</text>
                      </g>
                      <g onClick={() => { handleSeatClick('s207'); }} className="cursor-pointer">
                        <rect x="580" y="280" width="140" height="160" rx="4" fill={getRoomOverlayProps('s207').fill} fillOpacity={getRoomOverlayProps('s207').bgOpacity} stroke={getRoomOverlayProps('s207').stroke} strokeWidth={getRoomOverlayProps('s207').strokeWidth} />
                        <text x="650" y="298" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Suite C3</text>
                      </g>

                      {/* VIP Lounge (Center Shading) */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('vip_lounge'); }} className="cursor-pointer">
                        <rect x="220" y="80" width="220" height="80" rx="4" fill={getRoomOverlayProps('vip_lounge').fill} fillOpacity={getRoomOverlayProps('vip_lounge').bgOpacity} stroke={getRoomOverlayProps('vip_lounge').stroke} strokeWidth={getRoomOverlayProps('vip_lounge').strokeWidth} />
                        <text x="330" y="96" className="font-sans font-extrabold text-[8.5px] uppercase tracking-widest fill-slate-700 text-center" textAnchor="middle">VIP Lounge</text>
                      </g>

                      {/* Executive Boardroom (Center Bottom Shading) */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('exec_boardroom'); }} className="cursor-pointer">
                        <rect x="360" y="320" width="220" height="120" rx="4" fill={getRoomOverlayProps('exec_boardroom').fill} fillOpacity={getRoomOverlayProps('exec_boardroom').bgOpacity} stroke={getRoomOverlayProps('exec_boardroom').stroke} strokeWidth={getRoomOverlayProps('exec_boardroom').strokeWidth} />
                        <text x="470" y="336" className="font-sans font-extrabold text-[8.5px] uppercase tracking-widest fill-slate-700 text-center" textAnchor="middle">Executive Boardroom</text>
                      </g>

                      {/* Structural Concrete Walls Layout 2 */}
                      <g display="none">
                      <rect x="30" y="20" width="790" height="470" rx="6" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                      <line x1="200" y1="20" x2="200" y2="180" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="380" y1="20" x2="380" y2="180" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="460" y1="20" x2="460" y2="180" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="640" y1="20" x2="640" y2="180" stroke="#1e293b" strokeWidth="3.5" />

                      <line x1="140" y1="280" x2="140" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="280" y1="280" x2="280" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="360" y1="280" x2="360" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="500" y1="280" x2="500" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="580" y1="280" x2="580" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="720" y1="280" x2="720" y2="440" stroke="#1e293b" strokeWidth="3.5" />

                      {/* Restroom separating partition wall [NEW] */}
                      <line x1="150" y1="180" x2="150" y2="280" stroke="#1e293b" strokeWidth="3.5" />

                      {/* Door swings Layout 2 */}
                      <g opacity="0.8">
                        <line x1="200" y1="140" x2="185" y2="140" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 200 140 A 15 15 0 0 0 185 125" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        
                        <line x1="240" y1="140" x2="255" y2="140" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 240 140 A 15 15 0 0 1 255 125" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        <line x1="460" y1="140" x2="445" y2="140" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 460 140 A 15 15 0 0 0 445 125" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                      </g>
                      </g>
                    </>
                  ) : getFloorLayoutType(selectedFloorId) === 'executive' ? (
                    // ==========================================
                    // LAYOUT 4: EXECUTIVE HUB & PENTHOUSE
                    // ==========================================
                    <>
                      {/* Clickable transparent hot spots mapping rooms exactly */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('grand_levine_boardroom'); }} className="cursor-pointer">
                        <rect x="210" y="20" width="220" height="120" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="320" y="38" className={cn(
                          "font-sans font-extrabold text-[8.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'grand_levine_boardroom' ? "fill-indigo-600 font-black text-[9.5px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Grand Levine Boardroom</text>
                      </g>

                      <g onClick={() => { setActiveView('offices'); handleSeatClick('premium_office_1'); }} className="cursor-pointer">
                        <rect x="440" y="20" width="105" height="100" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="492" y="38" className={cn(
                          "font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'premium_office_1' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Premium Office 1</text>
                      </g>

                      <g onClick={() => { setActiveView('offices'); handleSeatClick('premium_focus_office_2'); }} className="cursor-pointer">
                        <rect x="550" y="20" width="105" height="100" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="602" y="38" className={cn(
                          "font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'premium_focus_office_2' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Premium Focus Office 2</text>
                      </g>

                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('work_collab_studio_f4'); }} className="cursor-pointer">
                        <rect x="30" y="280" width="295" height="210" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="175" y="300" className={cn(
                          "font-sans font-extrabold text-[8.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'work_collab_studio_f4' ? "fill-indigo-600 font-black text-[9.5px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Work & Collaboration Studio</text>
                      </g>

                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('grand_reception_f4'); }} className="cursor-pointer">
                        <rect x="30" y="140" width="330" height="140" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="195" y="155" className={cn(
                          "font-sans font-extrabold text-[8.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'grand_reception_f4' ? "fill-indigo-600 font-black text-[9.5px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Grand Reception Hall & Lounge</text>
                      </g>

                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('zen_wellness_f4'); }} className="cursor-pointer">
                        <rect x="660" y="240" width="160" height="250" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="740" y="260" className={cn(
                          "font-sans font-extrabold text-[9px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'zen_wellness_f4' ? "fill-emerald-800 font-black text-[10px]" : "fill-emerald-800 hover:fill-emerald-600"
                        )} textAnchor="middle">Zen Wellness Terrace & Relaxation</text>
                      </g>

                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('garden_passage_f4'); }} className="cursor-pointer">
                        <rect x="380" y="140" width="280" height="140" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="520" y="155" className={cn(
                          "font-sans font-extrabold text-[8.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer",
                          selectedSeatId === 'garden_passage_f4' ? "fill-indigo-600 font-black text-[9.5px]" : "fill-slate-700 hover:fill-indigo-500"
                        )} textAnchor="middle">Garden Passage</text>
                      </g>

                      {/* Executive Penthouse Washrooms & WC [NEW] */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('exec_washroom'); }} className="cursor-pointer">
                        <rect x="660" y="140" width="160" height="100" fill={getRoomOverlayProps('exec_washroom').fill} fillOpacity={getRoomOverlayProps('exec_washroom').bgOpacity} stroke={getRoomOverlayProps('exec_washroom').stroke} strokeWidth={getRoomOverlayProps('exec_washroom').strokeWidth} pointerEvents="all" />
                        <text x="740" y="160" className={cn("font-sans font-extrabold text-[8.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'exec_washroom' ? "fill-indigo-600 font-black text-[9.5px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Penthouse WC</text>
                      </g>

                      {/* Hidden decorative outlines for Layout 4 */}
                      <g display="none">
                        <rect x="30" y="20" width="790" height="470" rx="6" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                      </g>
                    </>
                  ) : getFloorLayoutType(selectedFloorId) === 'tech' ? (
                    // ==========================================
                    // LAYOUT 3: SV TECH & PODCAST CREATIVE HUB
                    // ==========================================
                    <>
                      {/* Corridors / Walkway Areas Layout 3 */}
                      <g opacity="0.8" display="none">
                        <rect x="220" y="20" width="40" height="420" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1" />
                        <rect x="220" y="240" width="480" height="60" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1" />
                        
                        <text x="240" y="160" className="font-sans font-bold text-[7.5px] uppercase tracking-[0.25em] fill-slate-350 pointer-events-none select-none text-center" transform="rotate(-90 240 160)" textAnchor="middle">
                          Tech Corridor Lane
                        </text>
                        <text x="460" y="275" className="font-sans font-bold text-[7.5px] uppercase tracking-[0.3em] fill-slate-350 pointer-events-none select-none text-center" textAnchor="middle">
                          Collaborative Bench Walkway
                        </text>
                      </g>

                      {/* Unisex Restroom Pods [NEW] */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('tech_washroom'); }} className="cursor-pointer">
                        <rect x="30" y="180" width="120" height="100" fill={getRoomOverlayProps('tech_washroom').fill} fillOpacity={getRoomOverlayProps('tech_washroom').bgOpacity} stroke={getRoomOverlayProps('tech_washroom').stroke} strokeWidth={getRoomOverlayProps('tech_washroom').strokeWidth} />
                        <text x="90" y="235" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'tech_washroom' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Unisex WC</text>
                        {/* Toilet symbols */}
                        <rect x="40" y="195" width="16" height="8" rx="1" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <ellipse cx="48" cy="209" rx="7" ry="8" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <rect x="100" y="195" width="16" height="8" rx="1" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <ellipse cx="108" cy="209" rx="7" ry="8" fill="none" stroke="#94a3b8" strokeWidth="1" />
                      </g>

                      {/* Collaborative Lounge Bench [NEW] */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('tech_lounge'); }} className="cursor-pointer">
                        <rect x="220" y="240" width="480" height="60" fill={getRoomOverlayProps('tech_lounge').fill} fillOpacity={getRoomOverlayProps('tech_lounge').bgOpacity} stroke={getRoomOverlayProps('tech_lounge').stroke} strokeWidth={getRoomOverlayProps('tech_lounge').strokeWidth} pointerEvents="all" />
                        <text x="460" y="275" className={cn("font-sans font-bold text-[7.5px] uppercase tracking-[0.3em] text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'tech_lounge' ? "fill-indigo-600 font-black text-[8.5px]" : "fill-slate-500 hover:fill-indigo-500")} textAnchor="middle">
                          Collaborative Lounge Bench
                        </text>
                      </g>

                      {/* Secure Tech Access Gate Entry [NEW] */}
                      <g opacity="0.9" transform="translate(10, 200)" display="none">
                        <circle cx="15" cy="15" r="10" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1" />
                        <path d="M 10 15 L 20 15 M 17 11 L 21 15 L 17 19" fill="none" stroke="#0369a1" strokeWidth="1.5" />
                        <text x="32" y="19" className="font-sans font-black text-[7px] fill-indigo-955 uppercase tracking-widest">Secure Tech Access Gate</text>
                      </g>

                      {/* Top & Bottom Exterior Glazing Windows [NEW] */}
                      <g opacity="0.8" display="none">
                        <rect x="80" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        
                        <rect x="80" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                      </g>

                      {/* Collaborative Hacking Open Space */}
                      <g onClick={() => setActiveView('desks')} className="cursor-pointer">
                        <rect x="280" y="20" width="420" height="210" rx="4" fill={getRoomOverlayProps('sv_hacking_zone').fill} fillOpacity={getRoomOverlayProps('sv_hacking_zone').bgOpacity} stroke={getRoomOverlayProps('sv_hacking_zone').stroke} strokeWidth={getRoomOverlayProps('sv_hacking_zone').strokeWidth} />
                        <text x="490" y="38" className="font-sans font-extrabold text-[9px] uppercase tracking-widest fill-slate-800 text-center" textAnchor="middle">Collaborative Open Hacking Zone</text>
                      </g>

                      {/* Maker Lab */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('maker_lab'); }} className="cursor-pointer">
                        <rect x="60" y="280" width="160" height="190" rx="4" fill={getRoomOverlayProps('maker_lab').fill} fillOpacity={getRoomOverlayProps('maker_lab').bgOpacity} stroke={getRoomOverlayProps('maker_lab').stroke} strokeWidth={getRoomOverlayProps('maker_lab').strokeWidth} />
                        <text x="140" y="296" className="font-sans font-extrabold text-[8.5px] uppercase tracking-widest fill-slate-700 text-center" textAnchor="middle">Hardware Maker Lab</text>
                      </g>

                      {/* Pitch Arena */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('pitch_arena'); }} className="cursor-pointer">
                        <rect x="520" y="280" width="180" height="190" rx="4" fill={getRoomOverlayProps('pitch_arena').fill} fillOpacity={getRoomOverlayProps('pitch_arena').bgOpacity} stroke={getRoomOverlayProps('pitch_arena').stroke} strokeWidth={getRoomOverlayProps('pitch_arena').strokeWidth} />
                        <text x="610" y="296" className="font-sans font-extrabold text-[8.5px] uppercase tracking-widest fill-slate-700 text-center" textAnchor="middle">Pitch Event Arena</text>
                      </g>

                      {/* Bay Suite A */}
                      <g onClick={() => { handleSeatClick('s305'); }} className="cursor-pointer">
                        <rect x="280" y="280" width="100" height="140" rx="4" fill={getRoomOverlayProps('s305').fill} fillOpacity={getRoomOverlayProps('s305').bgOpacity} stroke={getRoomOverlayProps('s305').stroke} strokeWidth={getRoomOverlayProps('s305').strokeWidth} />
                        <text x="330" y="296" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Bay Studio A</text>
                      </g>

                      {/* Bay Suite B */}
                      <g onClick={() => { handleSeatClick('s306'); }} className="cursor-pointer">
                        <rect x="400" y="280" width="100" height="140" rx="4" fill={getRoomOverlayProps('s306').fill} fillOpacity={getRoomOverlayProps('s306').bgOpacity} stroke={getRoomOverlayProps('s306').stroke} strokeWidth={getRoomOverlayProps('s306').strokeWidth} />
                        <text x="450" y="296" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 's201' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Bay Studio B</text>
                      </g>

                      {/* Structural Concrete Walls Layout 3 */}
                      <g display="none">
                      <rect x="30" y="20" width="790" height="470" rx="6" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                      <line x1="220" y1="20" x2="220" y2="440" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="280" y1="20" x2="280" y2="230" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="700" y1="20" x2="700" y2="230" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="280" y1="280" x2="700" y2="280" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="380" y1="280" x2="380" y2="420" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="500" y1="280" x2="500" y2="420" stroke="#1e293b" strokeWidth="3.5" />

                      {/* Restroom separating partition wall [NEW] */}
                      <line x1="150" y1="180" x2="150" y2="280" stroke="#1e293b" strokeWidth="3.5" />
                      {/* Maker lab table blueprints */}
                      <rect x="80" y="320" width="30" height="60" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                      <circle cx="150" cy="350" r="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                      </g>
                    </>
                  ) : (
                    // ==========================================
                    // LAYOUT 1: LOBBY & OPEN SPACE (HYDERABAD DEFAULT)
                    // ==========================================
                    <>
                      {/* Corridors / Walkway Areas Layout 1 */}
                      <g opacity="0.8" display="none">
                        {/* Vertical corridor */}
                        <rect x="210" y="20" width="35" height="360" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1" />
                        {/* Horizontal corridor */}
                        <rect x="210" y="300" width="500" height="80" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1" />
                        
                        {/* Walkway corridor labels */}
                        <text x="228" y="180" className="font-sans font-bold text-[7.5px] uppercase tracking-[0.25em] fill-slate-350 pointer-events-none select-none text-center" transform="rotate(-90 228 180)" textAnchor="middle">
                          Walkway Corridor
                        </text>
                        <text x="550" y="358" className="font-sans font-bold text-[8px] uppercase tracking-[0.3em] fill-slate-400 pointer-events-none select-none text-center font-bold" textAnchor="middle">
                          Central Corridor Passage
                        </text>
                      </g>

                      {/* Main Lobby Entrance Gate Indicator [NEW] */}
                      <g opacity="0.9" transform="translate(10, 200)" display="none">
                        <circle cx="15" cy="15" r="10" fill="#e2fbf4" stroke="#059669" strokeWidth="1" />
                        <path d="M 10 15 L 20 15 M 17 11 L 21 15 L 17 19" fill="none" stroke="#059669" strokeWidth="1.5" />
                        <text x="32" y="19" className="font-sans font-black text-[7px] fill-emerald-700 uppercase tracking-widest">Main Lobby Entry</text>
                      </g>

                      {/* Top & Bottom Exterior Glazing Windows [NEW] */}
                      <g opacity="0.8" display="none">
                        <rect x="80" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="17" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        
                        <rect x="80" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="260" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="480" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                        <rect x="660" y="497" width="100" height="6" fill="#e0f2fe" stroke="#1e293b" strokeWidth="0.8" />
                      </g>

                      {/* Room & Office Overlays */}
                      <g onClick={() => setActiveView('desks')} className="cursor-pointer">
                        <rect x="340" y="20" width="135" height="280" rx="4" fill={getRoomOverlayProps('open_space').fill} fillOpacity={getRoomOverlayProps('open_space').bgOpacity} stroke={getRoomOverlayProps('open_space').stroke} strokeWidth={getRoomOverlayProps('open_space').strokeWidth} />
                        <text x="407" y="36" className="font-sans font-extrabold text-[8px] uppercase tracking-widest fill-slate-500 opacity-90 pointer-events-none select-none text-center" textAnchor="middle">Open Space</text>
                      </g>
                      
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('boardroom'); }} className="cursor-pointer">
                        <rect x="245" y="20" width="95" height="100" rx="4" fill={getRoomOverlayProps('boardroom').fill} fillOpacity={getRoomOverlayProps('boardroom').bgOpacity} stroke={getRoomOverlayProps('boardroom').stroke} strokeWidth={getRoomOverlayProps('boardroom').strokeWidth} />
                        <text x="292" y="37" className="font-sans font-extrabold text-[8.5px] uppercase tracking-wider fill-slate-700 text-center font-bold" textAnchor="middle">Boardroom</text>
                      </g>
                      
                      {/* Welcome Reception */}
                      <g onClick={() => toast.info("Welcome Reception & Concierge Desk")} className="cursor-pointer">
                        <rect x="140" y="20" width="70" height="210" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="175" y="125" className="font-sans font-extrabold text-[8px] uppercase tracking-wider fill-emerald-800 text-center font-bold" textAnchor="middle" transform="rotate(-90 175 125)">
                          Welcome Reception
                        </text>
                        {/* Elegant reception desk capsule with green dot */}
                        <rect x="165" y="95" width="20" height="60" rx="10" fill="#ffffff" stroke="#2dd4bf" strokeWidth="1.2" />
                        <circle cx="175" cy="125" r="3.5" fill="#2dd4bf" />
                      </g>

                      {/* Work & Collaboration Studio */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('podcast'); }} className="cursor-pointer">
                        <rect x="475" y="125" width="160" height="175" rx="4" fill={getRoomOverlayProps('podcast').fill} fillOpacity={getRoomOverlayProps('podcast').bgOpacity} stroke={getRoomOverlayProps('podcast').stroke} strokeWidth={getRoomOverlayProps('podcast').strokeWidth} />
                        <text x="555" y="142" className="font-sans font-extrabold text-[8px] uppercase tracking-wider fill-slate-700 text-center font-bold" textAnchor="middle">Work & Collaboration Studio</text>
                      </g>

                      {/* Classroom */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('classroom'); }} className="cursor-pointer">
                        <rect x="635" y="125" width="185" height="175" rx="4" fill={getRoomOverlayProps('classroom').fill} fillOpacity={getRoomOverlayProps('classroom').bgOpacity} stroke={getRoomOverlayProps('classroom').stroke} strokeWidth={getRoomOverlayProps('classroom').strokeWidth} />
                        <text x="727" y="142" className="font-sans font-extrabold text-[9px] uppercase tracking-wider fill-slate-700 text-center font-bold" textAnchor="middle">Classroom</text>
                      </g>

                      {/* Premium Office */}
                      <g onClick={() => { setActiveView('offices'); handleSeatClick('office_1'); }} className="cursor-pointer">
                        <rect x="30" y="230" width="180" height="150" rx="4" fill={getRoomOverlayProps('office_1').fill} fillOpacity={getRoomOverlayProps('office_1').bgOpacity} stroke={getRoomOverlayProps('office_1').stroke} strokeWidth={getRoomOverlayProps('office_1').strokeWidth} />
                        <text x="120" y="250" className="font-sans font-extrabold text-[9px] uppercase tracking-wider fill-slate-700 text-center font-bold" textAnchor="middle">Premium Office</text>
                      </g>

                      {/* Lobby Washrooms & WC [NEW] */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('lobby_washroom'); }} className="cursor-pointer">
                        <rect x="215" y="235" width="90" height="60" rx="4" fill={getRoomOverlayProps('lobby_washroom').fill} fillOpacity={getRoomOverlayProps('lobby_washroom').bgOpacity} stroke={getRoomOverlayProps('lobby_washroom').stroke} strokeWidth={getRoomOverlayProps('lobby_washroom').strokeWidth} pointerEvents="all" />
                        <text x="260" y="250" className={cn("font-sans font-extrabold text-[8px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'lobby_washroom' ? "fill-indigo-600 font-black text-[9px]" : "fill-slate-700 hover:fill-indigo-500")} textAnchor="middle">Lobby WC</text>
                      </g>

                      {/* WorkSphere Café & Espresso Lounge */}
                      <g onClick={() => { setActiveView('rooms'); handleSeatClick('lobby_lounge'); }} className="cursor-pointer">
                        <rect x="30" y="380" width="330" height="110" rx="4" fill={getRoomOverlayProps('lobby_lounge').fill} fillOpacity={getRoomOverlayProps('lobby_lounge').bgOpacity} stroke={getRoomOverlayProps('lobby_lounge').stroke} strokeWidth={getRoomOverlayProps('lobby_lounge').strokeWidth} pointerEvents="all" />
                        <text x="195" y="400" className={cn("font-sans font-extrabold text-[9.5px] uppercase tracking-wider text-center transition-all duration-200 cursor-pointer", selectedSeatId === 'lobby_lounge' ? "fill-indigo-600 font-black text-[10.5px]" : "fill-emerald-800 hover:fill-emerald-600")} textAnchor="middle">WorkSphere Café & Espresso Lounge</text>
                      </g>

                      {/* Dedicated Booth A */}
                      <g onClick={() => handleSeatClick('ded_a')} className="cursor-pointer">
                        <rect x="360" y="380" width="75" height="110" rx="4" fill={getRoomOverlayProps('dedicated_a').fill} fillOpacity={getRoomOverlayProps('dedicated_a').bgOpacity} stroke={getRoomOverlayProps('dedicated_a').stroke} strokeWidth={getRoomOverlayProps('dedicated_a').strokeWidth} />
                      </g>
                      {/* Dedicated Booth B */}
                      <g onClick={() => handleSeatClick('ded_b')} className="cursor-pointer">
                        <rect x="435" y="380" width="75" height="110" rx="4" fill={getRoomOverlayProps('dedicated_b').fill} fillOpacity={getRoomOverlayProps('dedicated_b').bgOpacity} stroke={getRoomOverlayProps('dedicated_b').stroke} strokeWidth={getRoomOverlayProps('dedicated_b').strokeWidth} />
                      </g>

                      <text x="435" y="396" className="font-sans font-extrabold text-[7.5px] uppercase tracking-wide fill-slate-750 pointer-events-none select-none text-center font-bold" textAnchor="middle">Dedicated Desks</text>

                      {/* Lounge */}
                      <g onClick={() => { setActiveView('desks'); handleSeatClick('lounge_node'); }} className="cursor-pointer">
                        <rect x="510" y="380" width="70" height="110" rx="4" fill={getRoomOverlayProps('lounge').fill} fillOpacity={getRoomOverlayProps('lounge').bgOpacity} stroke={getRoomOverlayProps('lounge').stroke} strokeWidth={getRoomOverlayProps('lounge').strokeWidth} />
                        <text x="545" y="400" className="font-sans font-extrabold text-[9px] uppercase tracking-wider fill-slate-700 text-center font-bold" textAnchor="middle">Lounge</text>
                      </g>

                      {/* Zen Wellness & Focus Terrace */}
                      <g onClick={() => toast.info("Zen Wellness & Focus Terrace - Relax and Focus")} className="cursor-pointer">
                        <rect x="580" y="380" width="240" height="110" rx="4" fill="none" stroke="none" pointerEvents="all" />
                        <text x="700" y="400" className="font-sans font-extrabold text-[9.5px] uppercase tracking-wider fill-emerald-800 text-center font-bold" textAnchor="middle">Zen Wellness & Focus Terrace</text>
                        
{/* Ponds and armchair shapes hidden to let clean blueprint background show through */}
                      </g>

                      {/* Solid concrete outer walls */}
                      <g display="none">
                      <rect x="30" y="20" width="790" height="470" rx="6" fill="none" stroke="#1e293b" strokeWidth="4.5" />
                      
                      {/* Concrete inner walls dividers */}
                      <line x1="210" y1="20" x2="210" y2="380" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="140" y1="20" x2="140" y2="230" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="30" y1="230" x2="210" y2="230" stroke="#1e293b" strokeWidth="3.5" />
                      
                      <line x1="245" y1="20" x2="245" y2="120" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="245" y1="120" x2="340" y2="120" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="340" y1="20" x2="340" y2="300" stroke="#1e293b" strokeWidth="3.5" />
                      
                      <line x1="210" y1="300" x2="820" y2="300" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="475" y1="125" x2="475" y2="300" stroke="#cbd5e1" strokeWidth="2" />
                      <line x1="635" y1="125" x2="635" y2="300" stroke="#1e293b" strokeWidth="3.5" />
                      
                      <line x1="30" y1="380" x2="820" y2="380" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="360" y1="380" x2="360" y2="490" stroke="#1e293b" strokeWidth="3.5" />
                      
                      {/* Thick concrete separators between Dedicated Desks A and B */}
                      <line x1="435" y1="380" x2="435" y2="490" stroke="#1e293b" strokeWidth="4.5" />
                      <line x1="510" y1="380" x2="510" y2="490" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="580" y1="380" x2="580" y2="490" stroke="#1e293b" strokeWidth="3.5" />

                      {/* Bathroom partitions */}
                      <line x1="210" y1="230" x2="310" y2="230" stroke="#1e293b" strokeWidth="3.5" />
                      <line x1="310" y1="230" x2="310" y2="300" stroke="#1e293b" strokeWidth="3.5" />

                      {/* Door swings Layout 1 */}
                      <g opacity="0.8">
                        {/* Boardroom door swing */}
                        <line x1="245" y1="110" x2="260" y2="110" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 245 110 A 15 15 0 0 1 260 95" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* WC door swing */}
                        <line x1="310" y1="280" x2="325" y2="280" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 310 280 A 15 15 0 0 1 325 265" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Premium Office door swings */}
                        <line x1="210" y1="250" x2="195" y2="250" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 210 250 A 15 15 0 0 0 195 235" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        <line x1="210" y1="350" x2="195" y2="350" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 210 350 A 15 15 0 0 0 195 335" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Café door swing */}
                        <line x1="330" y1="380" x2="330" y2="395" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 330 380 A 15 15 0 0 1 345 395" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        
                        {/* Main Corridor Entry Swing */}
                        <line x1="210" y1="340" x2="195" y2="340" stroke="#475569" strokeWidth="1.5" />
                        <path d="M 210 340 A 15 15 0 0 0 195 325" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        
                        <line x1="210" y1="50" x2="210" y2="70" stroke="#4f46e5" strokeWidth="2.5" />
                        <circle cx="210" cy="60" r="1.5" fill="#4f46e5" />
                      </g>
                      </g>

                      {/* Toilet blueprints details WC */}
                      <g opacity="0.8" display="none">
                        <rect x="250" y="240" width="16" height="8" rx="1" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <ellipse cx="258" cy="256" rx="7" ry="8" fill="none" stroke="#94a3b8" strokeWidth="1" />
                        <text x="260" y="280" className="font-sans font-extrabold text-[8px] uppercase tracking-widest fill-slate-400 pointer-events-none select-none text-center" textAnchor="middle">WC</text>
                      </g>

                      {/* Furniture layouts details Lobby */}
                      <g opacity="0.85" display="none">
                        {/* Boardroom oval table and 6 chairs */}
                        <rect x="262" y="55" width="60" height="30" rx="15" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                        {[
                          { cx: 275, cy: 45 }, { cx: 292, cy: 45 }, { cx: 309, cy: 45 },
                          { cx: 275, cy: 95 }, { cx: 292, cy: 95 }, { cx: 309, cy: 95 }
                        ].map((c, i) => (
                          <circle key={i} cx={c.cx} cy={c.cy} r="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
                        ))}
                        
                        {/* Work Studio oval table and 6 chairs */}
                        <rect x="525" y="197" width="60" height="30" rx="15" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                        {[
                          { cx: 512, cy: 212 }, { cx: 598, cy: 212 },
                          { cx: 540, cy: 187 }, { cx: 570, cy: 187 },
                          { cx: 540, cy: 237 }, { cx: 570, cy: 237 }
                        ].map((c, i) => (
                          <circle key={i} cx={c.cx} cy={c.cy} r="4.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
                        ))}
                      </g>

                      {/* Classroom 4 desks and chairs */}
                      <g opacity="0.85">
                        {[
                          { rx: 655, ry: 175 }, { rx: 735, ry: 175 },
                          { rx: 655, ry: 230 }, { rx: 735, ry: 230 }
                        ].map((d, i) => (
                          <g key={i}>
                            <rect x={d.rx} y={d.ry} width="45" height="12" rx="1" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                            <circle cx={d.rx + 22.5} cy={d.ry + 22} r="4.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
                          </g>
                        ))}
                      </g>

                      {/* Premium Office vertical desk counter and 3 chairs */}
                      <g opacity="0.85">
                        <rect x="45" y="265" width="10" height="100" rx="2" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                        {[285, 315, 345].map((cy, i) => (
                          <circle key={i} cx={65} cy={cy} r="4.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
                        ))}
                      </g>
                    </>
                  )}

                  {/* === BLUEPRINT WINDOWS (OUTER WALL PANELS - COMMON FOR PERIMETER) === */}
                  <g opacity="0.8" display="none">
                    {/* Top perimeter windows */}
                    <rect x="70" y="18" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="70" y1="20" x2="125" y2="20" stroke="#1e293b" strokeWidth="0.8" />
                    <rect x="490" y="18" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="490" y1="20" x2="545" y2="20" stroke="#1e293b" strokeWidth="0.8" />
                    <rect x="730" y="18" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="730" y1="20" x2="785" y2="20" stroke="#1e293b" strokeWidth="0.8" />

                    {/* Bottom perimeter windows */}
                    <rect x="70" y="498" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="70" y1="500" x2="125" y2="500" stroke="#1e293b" strokeWidth="0.8" />
                    <rect x="280" y="498" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="280" y1="500" x2="335" y2="500" stroke="#1e293b" strokeWidth="0.8" />
                    <rect x="530" y="498" width="55" height="4" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
                    <line x1="530" y1="500" x2="585" y2="500" stroke="#1e293b" strokeWidth="0.8" />
                  </g>


                  {/* =======================================================
                      INTERACTIVE SEATS NODE PROJECTION OVERLAY
                      ======================================================= */}
                  {filteredSeats.map((seat) => {
                    const isSelected = seat.id === selectedSeatId;
                    
                    // Project seat coordinates dynamically to SVG viewport bounds
                    const cx = (seat.pos_x * 850) / 100;
                    const cy = (seat.pos_y * 520) / 100;

                    let fill = '#def7ec'; // Soft Mint (Available)
                    let stroke = '#059669';
                    let textColor = '#047857';
                    let glowColor = 'rgba(16,185,129,0.1)';
                    
                    if (seat.status === 'occupied') {
                      fill = '#ffe4e6'; // Soft Peach
                      stroke = '#fb7185';
                      textColor = '#be123c';
                      glowColor = 'rgba(251,113,133,0.1)';
                    } else if (seat.status === 'reserved') {
                      fill = '#f3e8ff'; // Soft Lavender
                      stroke = '#c084fc';
                      textColor = '#7e22ce';
                      glowColor = 'rgba(192,132,252,0.1)';
                    } else if (seat.status === 'maintenance') {
                      fill = '#fef3c7'; // Amber
                      stroke = '#f59e0b';
                      textColor = '#b45309';
                      glowColor = 'rgba(245,158,11,0.1)';
                    }

                    if (isSelected) {
                      fill = '#6366f1'; // Vivid Indigo active
                      stroke = '#ffffff';
                      textColor = '#ffffff';
                      glowColor = 'rgba(99,102,241,0.3)';
                    }

                    return (
                      <motion.g
                        key={seat.id}
                        whileHover={{ scale: 1.15 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        onClick={() => handleSeatClick(seat.id)}
                        className="cursor-pointer origin-center"
                        style={{ transformOrigin: `${cx}px ${cy}px` }}
                      >
                        {/* Chair vector outline behind desk */}
                        <path
                          d={`M ${cx - 7} ${cy + 13} A 7 7 0 0 1 ${cx + 7} ${cy + 13}`}
                          fill="none"
                          stroke={isSelected ? '#4f46e5' : '#cbd5e1'}
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                        
                        {/* Desk base drop-shadow */}
                        <rect
                          x={cx - 13.5}
                          y={cy - 13.5}
                          width={27}
                          height={27}
                          rx={4}
                          fill={fill}
                          opacity={isSelected ? 0.35 : 0.05}
                          style={{
                            filter: 'url(#deskShadow)',
                          }}
                        />

                        {/* Interactive Desk Node */}
                        <rect
                          x={cx - 12}
                          y={cy - 12}
                          width={24}
                          height={24}
                          rx={3.5}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isSelected ? 2 : 1.2}
                          className="transition-all duration-300"
                        />

                        {/* Seat label */}
                        <text
                          x={cx}
                          y={cy + 3}
                          textAnchor="middle"
                          fill={textColor}
                          fontSize="7.5"
                          fontWeight="extrabold"
                          className="font-sans pointer-events-none select-none"
                        >
                          {seat.name.includes('OS-') ? seat.name.replace('OS-', '') : seat.name.replace('SV-A', 'A').replace('Desk ', '')}
                        </text>
                      </motion.g>
                    );
                  })}

                </svg>

              </div>

              {/* Bottom Symmetrical Legend Bar matching uploaded screens exactly */}
              <div className="flex items-center justify-center gap-6 mt-4 pt-3.5 border-t border-slate-200 text-[10.5px] font-bold text-slate-500 select-none">
                {activeView !== 'occupancy' ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_4px_rgba(16,185,129,0.3)]" />
                      <span>Available</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#fb7185] shadow-[0_0_4px_rgba(251,113,133,0.3)]" />
                      <span>Occupied</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#c084fc] shadow-[0_0_4px_rgba(192,132,252,0.3)]" />
                      <span>Fully assigned</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f1f5f9] border border-slate-350" />
                      <span>Unavailable</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_4px_rgba(16,185,129,0.3)]" />
                      <span>Available or partially assigned</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#c084fc] shadow-[0_0_4px_rgba(192,132,252,0.3)]" />
                      <span>Fully assigned</span>
                    </div>
                  </>
                )}
              </div>

            </CardContent>
          </Card>
        </div>

        {/* Bottom Half: Interactive Seat Booking & Assignment drawer (Left) + Occupancy Utilization stats (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          
          {/* 3. Dynamic Booking & Details Panel */}
          <Card className="lg:col-span-2 bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Resource Configuration & Booking Form
              </CardTitle>
            </CardHeader>
            
            <CardContent className="py-5 flex-grow flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {selectedItem ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch"
                  >
                    
                    {/* Selected Entity Card */}
                    <div className="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-200 shadow-sm flex flex-col justify-between min-h-[140px] text-indigo-950">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] uppercase font-extrabold tracking-widest text-indigo-650">Selected {selectedItem.entityType}</span>
                          <Badge className={cn(
                            "text-[8px] font-bold px-1.5 py-0 capitalize",
                            selectedItem.status === 'available' ? "bg-emerald-600" : selectedItem.status === 'occupied' ? "bg-rose-600" : "bg-purple-600"
                          )}>
                            {selectedItem.status}
                          </Badge>
                        </div>
                        <h4 className="text-base font-extrabold text-indigo-950 mt-1.5 flex items-center gap-1.5">
                          <span className="w-6.5 h-6.5 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md">
                            {selectedItem.name.includes('OS-') ? selectedItem.name : selectedItem.name[0]}
                          </span>
                          {selectedItem.name}
                        </h4>
                      </div>
                      <div className="mt-3.5 text-xs">
                        <div className="text-indigo-400 font-semibold">
                          Capacity: {'capacity' in selectedItem ? `${selectedItem.capacity} Seats` : '1 Seat'}
                        </div>
                        <div className="font-extrabold text-indigo-900 mt-0.5">
                          Rate: ${selectedItem.hourly_rate}/hr • ${selectedItem.hourly_rate * 8}/day
                        </div>
                      </div>
                    </div>

                    {/* Booking Form Fields */}
                    <div className="md:col-span-2 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Member Dropdown */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Member / Client</label>
                          <Select value={bookingUser} onValueChange={(val) => setBookingUser(val || '')}>
                            <SelectTrigger className="w-full bg-white border-slate-200 text-slate-800 text-xs h-9.5">
                              <SelectValue placeholder="Select member" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-slate-200 text-slate-800">
                              <SelectItem value="Aditi Sharma">Aditi Sharma (DevCorp)</SelectItem>
                              <SelectItem value="Rahul Sen">Rahul Sen (Growth Inc.)</SelectItem>
                              <SelectItem value="Pooja Hegde">Pooja Hegde (Freelancer)</SelectItem>
                              <SelectItem value="Alex Mercer">Alex Mercer (Operator)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Start time fields */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Start Date/Time</label>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              type="date"
                              value={bookingDateStr}
                              disabled
                              className="bg-slate-50 border-slate-200 text-slate-500 text-[10px] h-9.5 px-2 cursor-not-allowed"
                            />
                            <Input
                              type="time"
                              value={bookingTime}
                              onChange={(e) => setArrivalTime(e.target.value)}
                              className="bg-white border-slate-200 text-slate-800 text-[10px] h-9.5 px-2"
                            />
                          </div>
                        </div>

                      </div>

                      {/* End time row & Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                        <div className="space-y-1.5 flex-1 min-w-[200px]">
                          <label className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">End Date/Time</label>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              type="date"
                              value={bookingDateStr}
                              disabled
                              className="bg-slate-50 border-slate-200 text-slate-500 text-[10px] h-9.5 px-2 cursor-not-allowed"
                            />
                            <Input
                              type="time"
                              value={endTime}
                              onChange={(e) => setEndTime(e.target.value)}
                              className="bg-white border-slate-200 text-slate-800 text-[10px] h-9.5 px-2"
                            />
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 pt-5">
                          {selectedItem.status === 'available' ? (
                            <Button
                              onClick={handleBookingSubmit}
                              disabled={isSubmitLoading}
                              className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs h-9.5 px-4 cursor-pointer rounded-lg shadow-sm shrink-0"
                            >
                              {isSubmitLoading ? 'Saving...' : 'Book Resource'}
                            </Button>
                          ) : (
                            <Button
                              onClick={handleCheckoutSubmit}
                              disabled={isSubmitLoading}
                              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-9.5 px-4 cursor-pointer rounded-lg shrink-0"
                            >
                              {isSubmitLoading ? 'Releasing...' : 'Release Resource'}
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            onClick={() => setSelectedSeatId(null)}
                            className="bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600 text-xs h-9.5 px-3 rounded-lg cursor-pointer"
                          >
                            Clear
                          </Button>
                        </div>
                      </div>

                    </div>

                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-xs text-slate-400 font-semibold select-none">
                    <Info className="w-6 h-6 text-slate-350 mb-2" />
                    <span>Please select a desk, meeting room, or office on the vector layout above to manage bookings.</span>
                  </div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* 4. Occupancy Utilization Stats Panel */}
          <Card className="bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Floor Space Utilization
              </CardTitle>
            </CardHeader>
            
            <CardContent className="py-6 flex items-center justify-around h-full">
              <div className="grid grid-cols-2 gap-6 w-full text-center select-none">
                
                {/* Desks utilization */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Active Desks</span>
                  <h4 className="text-2xl font-extrabold text-slate-800">
                    {occupiedDesks}/{totalSeats}
                  </h4>
                  <Badge variant="outline" className="border-indigo-100 text-indigo-650 bg-indigo-50 font-bold text-[9px]">
                    {Math.round((occupiedDesks / totalSeats) * 100)}% Occupancy
                  </Badge>
                </div>

                {/* Rooms Available */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Available Rooms</span>
                  <h4 className="text-2xl font-extrabold text-emerald-600">{availableRooms}/{totalRooms}</h4>
                  <Badge variant="outline" className="border-emerald-100 text-emerald-600 bg-emerald-50 font-bold text-[9px]">
                    {Math.round((availableRooms / totalRooms) * 100)}% Open
                  </Badge>
                </div>

                {/* Offices Available */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Available Offices</span>
                  <h4 className="text-2xl font-extrabold text-purple-600">{availableOffices}/{totalOffices}</h4>
                  <Badge variant="outline" className="border-purple-100 text-purple-600 bg-purple-50 font-bold text-[9px]">
                    {Math.round((availableOffices / totalOffices) * 100)}% Open
                  </Badge>
                </div>

                {/* Total utilization score */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">Health Score</span>
                  <h4 className="text-2xl font-extrabold text-indigo-650">92%</h4>
                  <Badge variant="outline" className="border-indigo-100 text-indigo-650 bg-indigo-50 font-bold text-[9px]">
                    Excellent Yield
                  </Badge>
                </div>

              </div>
            </CardContent>

            <CardFooter className="py-2.5 bg-slate-50/50 border-t border-slate-150 text-center flex justify-center text-[10px] text-slate-400 font-semibold select-none">
              <span className="flex items-center gap-1 text-indigo-650 font-bold bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5" /> High-Fidelity Active Map
              </span>
            </CardFooter>
          </Card>

        </div>

      </main>
    </div>
  );
}
