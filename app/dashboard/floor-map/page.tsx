'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useCoworkingStore } from '@/store/coworkingStore';
import { 
  Search, Users, CheckCircle, Calendar, 
  Layers, Lock, Coffee, Compass, HelpCircle, 
  Activity, Sparkles, Plus, X, 
  Tv, Wifi, ShieldAlert, Check
} from 'lucide-react';
import { Seat, SeatType, SeatStatus } from '@/types';
import { toast } from 'sonner';

// Coordinates mapping details for seats based on their type and index on each floor
const getSeatCoordinates = (type: SeatType, index: number, branchId: string) => {
  if (type === 'hotdesk') {
    if (branchId === 'b2') {
      // Wayne Foyer - 4 standard clusters of 6 desks, 0 gap desks
      const cluster = Math.floor(index / 6) % 4;
      const deskInCluster = index % 6;
      const clusterX = [240, 280, 320, 360][cluster];
      const clusterY = 130;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-18, 0, 18][Math.floor(deskInCluster / 2)];
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    } else if (branchId === 'b3') {
      // Al-Kindi Hub - 2 standard clusters of 6, 3 gap clusters of 4 (Indices >= 12)
      if (index >= 12) {
        const cluster = Math.floor((index - 12) / 4) % 3;
        const deskInCluster = (index - 12) % 4;
        const clusterX = [440, 480, 520][cluster];
        const clusterY = 285;
        const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
        const offsetY = Math.floor(deskInCluster / 2) === 0 ? -10 : 10;
        return { x: clusterX + offsetX, y: clusterY + offsetY };
      }
      const cluster = Math.floor(index / 6) % 2;
      const deskInCluster = index % 6;
      const clusterX = [280, 320][cluster];
      const clusterY = 130;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-18, 0, 18][Math.floor(deskInCluster / 2)];
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    } else {
      // Stark Tower (b1) - 3 standard clusters of 6, 2 gap clusters of 4 (Indices >= 18)
      if (index >= 18) {
        const cluster = Math.floor((index - 18) / 4);
        const deskInCluster = (index - 18) % 4;
        const clusterX = [440, 520][cluster]; // Corrected from [460, 540] to align with [440, 520] CAD islands
        const clusterY = 285;
        const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
        const offsetY = Math.floor(deskInCluster / 2) === 0 ? -10 : 10;
        return { x: clusterX + offsetX, y: clusterY + offsetY };
      }
      const cluster = Math.floor(index / 6) % 3;
      const deskInCluster = index % 6;
      const clusterX = [260, 300, 340][cluster];
      const clusterY = 130;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-18, 0, 18][Math.floor(deskInCluster / 2)];
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    }
  } else if (type === 'dedicated') {
    if (branchId === 'b2') {
      // Wayne Foyer - 2 clusters of 10 desks
      const cluster = Math.floor(index / 10) % 2;
      const deskInCluster = index % 10;
      const clusterX = [280, 320][cluster];
      const clusterY = 330;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-38.5, -19, 0, 19, 38.5][Math.floor(deskInCluster / 2)]; // Perfectly aligned vertically
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    } else if (branchId === 'b3') {
      // Al-Kindi Hub - 4 clusters of 10 desks
      const cluster = Math.floor(index / 10) % 4;
      const deskInCluster = index % 10;
      const clusterX = [240, 280, 320, 360][cluster];
      const clusterY = 330;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-38.5, -19, 0, 19, 38.5][Math.floor(deskInCluster / 2)]; // Perfectly aligned vertically
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    } else {
      // Stark Tower (b1) - 3 clusters of 10 desks
      const cluster = Math.floor(index / 10) % 3;
      const deskInCluster = index % 10;
      const clusterX = [260, 300, 340][cluster];
      const clusterY = 330;
      const offsetX = deskInCluster % 2 === 0 ? -10 : 10;
      const offsetY = [-38.5, -19, 0, 19, 38.5][Math.floor(deskInCluster / 2)]; // Perfectly aligned vertically
      return { x: clusterX + offsetX, y: clusterY + offsetY };
    }
  } else {
    // Premium suites (Offices P1 - P4) at top right (x: 620 to 820, y: 60 to 200)
    const officeIdx = index % 4;
    let officeX = [645, 695, 745, 795][officeIdx];
    if (branchId === 'b2') {
      officeX = [650, 700, 750, 800][officeIdx];
    } else if (branchId === 'b3') {
      officeX = [642, 687, 737, 792][officeIdx];
    }
    const officeY = 172; // Shifted down to the bottom glass windows to completely clear room text labels at the center
    
    // Offset slightly if there are multiple seats per office suite
    const subIdx = Math.floor(index / 4);
    const offsetX = subIdx % 2 === 0 ? -8 : 8;
    const offsetY = Math.floor(subIdx / 2) === 0 ? -6 : 6; // Refined to make dots fit compactly in the bottom corners
    
    return { x: officeX + offsetX, y: officeY + offsetY };
  }
};

export default function FloorMapPage() {
  const { 
    branches, 
    floors, 
    seats, 
    bookings,
    selectedBranchId, 
    selectedFloorId, 
    setSelectedBranchId, 
    setSelectedFloorId,
    bookSeat,
    modifySeatState,
    bookRoom,
    cancelRoomBooking,
    roomBookings,
    addSeatState,
    addRoomState,
    meetingRooms,
    currentRole,
    currentUser
  } = useCoworkingStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [clientNameInput, setClientNameInput] = useState('');
  const [durationInput, setDurationInput] = useState('4');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Active seat booking calculation at top-level
  const activeSeatBooking = useMemo(() => {
    if (!selectedSeat) return null;
    return bookings.find(b => b.seat_id === selectedSeat.id && b.status === 'active');
  }, [bookings, selectedSeat]);

  // Active branch & floor configurations
  const activeBranch = useMemo(() => branches.find(b => b.id === selectedBranchId), [branches, selectedBranchId]);
  const activeFloor = useMemo(() => floors.find(f => f.id === selectedFloorId), [floors, selectedFloorId]);
  const branchFloors = useMemo(() => floors.filter(f => f.branch_id === selectedBranchId), [floors, selectedBranchId]);

  // List of active room definitions for rendering & clicking
  // List of active room definitions for rendering & clicking
  const floorRooms = useMemo(() => {
    const baseRooms = [
      {
        id: 'room-reception',
        name: selectedBranchId === 'b2' ? 'Wayne Welcome Lounge' : selectedBranchId === 'b3' ? 'Grand Parisian Foyer' : 'Welcome Reception & Foyer',
        shortName: 'Reception',
        type: 'reception',
        x: 50, 
        y: selectedBranchId === 'b3' ? 180 : 200, 
        w: 130, 
        h: selectedBranchId === 'b3' ? 140 : 120,
        description: selectedBranchId === 'b2' ? 'Main greeting lobby, visitor screening, and security sign-in.' : selectedBranchId === 'b3' ? 'Main lobby featuring botanical archways, visitor kiosk, and sign-in.' : 'Main greeting lobby, sign-in kiosk, guest check-in desk.',
        capacity: 15,
        amenities: ['Coffee Access', 'Kiosk Kiosks', 'Social Lounge access']
      },
      {
        id: 'room-top-lounge',
        name: selectedBranchId === 'b2' ? 'Alfred Social Club' : selectedBranchId === 'b3' ? 'Montmartre Art Café' : 'Central Social Lounge',
        shortName: selectedBranchId === 'b2' ? 'Social Club' : selectedBranchId === 'b3' ? 'Art Café' : 'Social Lounge',
        type: 'lounge',
        x: selectedBranchId === 'b2' ? 420 : 50, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 160 : 130, 
        h: selectedBranchId === 'b3' ? 120 : 140,
        description: selectedBranchId === 'b2' ? 'High-back leather armchairs, private library shelves, and ambient fireplace.' : selectedBranchId === 'b3' ? 'Cozy creative seating, ambient Parisian jazz music, and whiteboard boards.' : 'Informal dynamic meeting area, comfortable sofas, plants.',
        capacity: 10,
        amenities: selectedBranchId === 'b2' ? ['Soft Leather Chairs', 'Fireplace Vibe', 'Magazines'] : ['Creative Boards', 'Soft Seating', 'Social Vibe']
      },
      {
        id: 'room-quiet-pods',
        name: selectedBranchId === 'b2' ? 'Batcave Secure Pods' : selectedBranchId === 'b3' ? 'Sorbonne Focus Nooks' : 'Quiet Focus Pods',
        shortName: 'Quiet Pods',
        type: 'office',
        x: 50, y: 320, w: 130, h: 140,
        description: selectedBranchId === 'b2' ? 'Encrypted terminal connections, acoustic steel isolation, and deep-focus seating.' : selectedBranchId === 'b3' ? 'Silent individual focus booths with adjustable study lights and ergonomic seating.' : 'Soundproof individual focus booths equipped with ergonomic seating, power links, and adjustable task lighting.',
        capacity: 4,
        amenities: ['Acoustic insulation', 'Ergonomic task chair', 'Adjustable lighting', 'USB-C Charging']
      },
      {
        id: 'room-cafe',
        name: selectedBranchId === 'b2' ? 'Wayne Manor Dining' : selectedBranchId === 'b3' ? 'Rive Gauche Café' : 'WorkSphere Café & Bar',
        shortName: 'Café & Bar',
        type: 'cafe',
        x: selectedBranchId === 'b2' ? 50 : 420, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 130 : 160, 
        h: selectedBranchId === 'b3' ? 120 : 140,
        description: selectedBranchId === 'b2' ? 'Butler-style coffee bar, fresh organic refreshments, and corporate seating.' : selectedBranchId === 'b3' ? 'Freshly baked pastries, artisanal espresso roasters, and organic tea bar.' : 'Artisanal kitchen bar, seating stools, organic refreshments.',
        capacity: 20,
        amenities: ['Coffee Machine', 'High Stools', 'Snacks']
      },
      {
        id: 'room-washrooms',
        name: 'Executive Washrooms & WC',
        shortName: 'Washrooms',
        type: 'washrooms',
        x: 420, 
        y: selectedBranchId === 'b3' ? 300 : 320, 
        w: 80, 
        h: selectedBranchId === 'b3' ? 160 : 140,
        description: 'Restrooms with premium toiletries and hot water.',
        capacity: 4,
        amenities: ['Premium toiletries', 'Touchless sinks']
      },
      {
        id: 'room-foyer-lounge',
        name: 'Foyer Collaboration Lounge',
        shortName: 'Foyer Lounge',
        type: 'lounge',
        x: 500, 
        y: selectedBranchId === 'b3' ? 300 : 320, 
        w: 80, 
        h: selectedBranchId === 'b3' ? 90 : 80,
        description: 'Cozy seating nook situated near washrooms and the printer hub.',
        capacity: 4,
        amenities: ['Plush armchairs', 'Whiteboard']
      },
      {
        id: 'room-print-hub',
        name: 'Secure Printing & Copy Hub',
        shortName: 'Print Hub',
        type: 'washrooms',
        x: 500, 
        y: selectedBranchId === 'b3' ? 390 : 400, 
        w: 80, 
        h: selectedBranchId === 'b3' ? 70 : 60,
        description: 'Self-service printer hub equipped with high-speed multi-function copiers, secure member release, and paper/binding station.',
        capacity: 2,
        amenities: ['High-speed Multi-Printer', 'Secure Keycard Release', 'Paper Guillotine', 'Document Binding']
      },
      {
        id: 'room-boardroom',
        name: selectedBranchId === 'b2' ? 'Wayne Enterprises Boardroom' : selectedBranchId === 'b3' ? 'Al-Kindi Council Chamber' : 'Executive Boardroom (B1)',
        shortName: 'Boardroom',
        type: 'boardroom',
        x: selectedBranchId === 'b3' ? 730 : 620, 
        y: 260, 
        w: selectedBranchId === 'b2' ? 110 : 90, 
        h: 200,
        description: selectedBranchId === 'b2' ? 'Corporate mahogany conference table, smart holographic screens, and secure communication link.' : selectedBranchId === 'b3' ? 'Design-thinking Council chamber with interactive digital screens and mobile displays.' : 'Premium presentation space with smart screens, 4K cameras.',
        capacity: 12,
        amenities: ['4K Camera System', 'Zoom Room Tech', 'Conference table', 'Glass Board']
      },
      {
        id: 'room-conf-1',
        name: 'Conference Room C1',
        shortName: 'Conf. C1',
        type: 'conference',
        x: selectedBranchId === 'b3' ? 620 : selectedBranchId === 'b2' ? 730 : 710, 
        y: 260, 
        w: selectedBranchId === 'b3' ? 110 : selectedBranchId === 'b2' ? 90 : 110, 
        h: 100,
        description: 'Dynamic team room suitable for creative workshops.',
        capacity: 8,
        amenities: ['Ultra-wide TV', 'Mobile whiteboard']
      },
      {
        id: 'room-conf-2',
        name: 'Conference Room C2',
        shortName: 'Conf. C2',
        type: 'conference',
        x: selectedBranchId === 'b3' ? 620 : selectedBranchId === 'b2' ? 730 : 710, 
        y: 360, 
        w: selectedBranchId === 'b3' ? 110 : selectedBranchId === 'b2' ? 90 : 110, 
        h: 100,
        description: 'Compact focus room perfect for presentations.',
        capacity: 6,
        amenities: ['Flat Screen TV', 'Acoustic wall-panels']
      },
      // The 4 private suites
      {
        id: 'room-p1',
        name: 'Private Suite P1',
        shortName: 'Suite P1',
        type: 'office',
        x: 620, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 60 : selectedBranchId === 'b3' ? 45 : 50, 
        h: 140,
        description: 'Dedicated team office suite with acoustic glass frontage.',
        capacity: 4,
        amenities: ['Desks & Office Chairs', 'Fitted storage', 'Keycard Access']
      },
      {
        id: 'room-p2',
        name: 'Private Suite P2',
        shortName: 'Suite P2',
        type: 'office',
        x: selectedBranchId === 'b2' ? 680 : selectedBranchId === 'b3' ? 665 : 670, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 40 : selectedBranchId === 'b3' ? 45 : 50, 
        h: 140,
        description: 'Secure lockable team suite with high ceiling.',
        capacity: 4,
        amenities: ['Executive desks', 'Dedicated whiteboard']
      },
      {
        id: 'room-p3',
        name: 'Private Suite P3',
        shortName: 'Suite P3',
        type: 'office',
        x: selectedBranchId === 'b2' ? 720 : selectedBranchId === 'b3' ? 710 : 720, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 60 : selectedBranchId === 'b3' ? 55 : 50, 
        h: 140,
        description: 'Fitted premium glass-front suite with corporate layouts.',
        capacity: 4,
        amenities: ['Comfort office chairs', 'Keycard Access']
      },
      {
        id: 'room-p4',
        name: 'Private Suite P4',
        shortName: 'Suite P4',
        type: 'office',
        x: selectedBranchId === 'b2' ? 780 : selectedBranchId === 'b3' ? 765 : 770, 
        y: 60, 
        w: selectedBranchId === 'b2' ? 40 : selectedBranchId === 'b3' ? 55 : 50, 
        h: 140,
        description: 'Corner private suite with beautiful street overlook.',
        capacity: 4,
        amenities: ['Double monitors support', 'Independent HVAC']
      }
    ];
    return baseRooms;
  }, [selectedBranchId]);

  // Synchronize dynamic seats & rooms with the store so bookings work seamlessly
  useEffect(() => {
    if (!selectedFloorId) return;
    
    // 1. Check and register seats if they don't exist in store
    const currentSeats = seats.filter(s => s.floor_id === selectedFloorId);
    
    // Seat counts depend on active branch:
    // b1: 26 hotdesks, 30 dedicated
    // b2: 24 hotdesks, 20 dedicated
    // b3: 24 hotdesks, 40 dedicated
    let hotdeskCount = 26;
    let dedicatedCount = 30;
    if (selectedBranchId === 'b2') {
      hotdeskCount = 24;
      dedicatedCount = 20;
    } else if (selectedBranchId === 'b3') {
      hotdeskCount = 24;
      dedicatedCount = 40;
    }

    const expectedSeatIds = [
      ...Array.from({ length: hotdeskCount }, (_, i) => `seat-hotdesk-${selectedFloorId}-${i}`),
      ...Array.from({ length: dedicatedCount }, (_, i) => `seat-dedicated-${selectedFloorId}-${i}`)
    ];
    const missingSeatsExist = expectedSeatIds.some(id => !seats.some(s => s.id === id));
    
    if (missingSeatsExist) {
      const newSeats: Seat[] = [];
      // Register default hotdesks
      for (let i = 0; i < hotdeskCount; i++) {
        newSeats.push({
          id: `seat-hotdesk-${selectedFloorId}-${i}`,
          floor_id: selectedFloorId,
          name: `H-${String(i + 1).padStart(2, '0')}`,
          status: i % 5 === 0 ? 'occupied' : 'available',
          type: 'hotdesk',
          hourly_rate: 10.0,
          pos_x: 0,
          pos_y: 0,
          occupant_name: i % 5 === 0 ? ['Alice Smith', 'Bob Jones', 'Charlie Brown'][i % 3] : undefined
        });
      }
      // Register default dedicated desks
      for (let i = 0; i < dedicatedCount; i++) {
        newSeats.push({
          id: `seat-dedicated-${selectedFloorId}-${i}`,
          floor_id: selectedFloorId,
          name: `D-${String(i + 1).padStart(2, '0')}`,
          status: i % 4 === 0 ? 'occupied' : 'available',
          type: 'dedicated',
          hourly_rate: 15.0,
          pos_x: 0,
          pos_y: 0,
          occupant_name: i % 4 === 0 ? ['Diana Prince', 'Elon M.', 'Sarah Jenkins'][i % 3] : undefined
        });
      }
      
      // Zustand atomic batch state update ensuring complete uniqueness (idempotent check)
      useCoworkingStore.setState(state => {
        const uniqueNewSeats = newSeats.filter(ns => !state.seats.some(s => s.id === ns.id));
        return {
          seats: [...state.seats, ...uniqueNewSeats]
        };
      });
    }
    
    // 2. Check and register rooms inside state.meetingRooms
    const newRooms: any[] = [];
    floorRooms.forEach(room => {
      const exists = meetingRooms.some(r => r.id === room.id);
      if (!exists) {
        newRooms.push({
          id: room.id,
          branch_id: selectedBranchId,
          name: room.name,
          capacity: room.capacity,
          amenities: room.amenities,
          hourly_rate: room.type === 'office' ? 40 : room.type === 'boardroom' ? 75 : room.type === 'conference' ? 35 : 15
        });
      }
    });

    if (newRooms.length > 0) {
      useCoworkingStore.setState(state => {
        const uniqueNewRooms = newRooms.filter(nr => !state.meetingRooms.some(r => r.id === nr.id));
        return {
          meetingRooms: [...state.meetingRooms, ...uniqueNewRooms]
        };
      });
    }

    // 3. Pre-populate sample occupied room bookings if roomBookings is empty
    const checkAndBook = async () => {
      const now = Date.now();
      const hasCustomBookings = roomBookings.some(rb => rb.room_id.startsWith('room-'));
      if (!hasCustomBookings) {
        await bookRoom(
          'room-p1', 
          '00000000-0000-0000-0000-000000000902', 
          'Michael Chang', 
          new Date(now - 1.5 * 60 * 60 * 1000).toISOString(), 
          new Date(now + 2.5 * 60 * 60 * 1000).toISOString()
        );
        await bookRoom(
          'room-boardroom', 
          '00000000-0000-0000-0000-000000000904', 
          'Marcus Aurelius', 
          new Date(now - 45 * 60 * 1000).toISOString(), 
          new Date(now + 1.25 * 60 * 60 * 1000).toISOString()
        );
      }
    };
    checkAndBook();
  }, [selectedFloorId, selectedBranchId]);

  // If selectedFloorId is not on the active branch, fix selected floor
  useEffect(() => {
    const relevantFloors = floors.filter(f => f.branch_id === selectedBranchId);
    if (relevantFloors.length > 0 && !relevantFloors.some(f => f.id === selectedFloorId)) {
      setSelectedFloorId(relevantFloors[0].id);
    }
    // Clean up selections
    setSelectedSeat(null);
    setSelectedRoom(null);
  }, [selectedBranchId, floors, selectedFloorId, setSelectedFloorId]);

  // Prefill Customer Name in the Booking form
  useEffect(() => {
    if (currentRole === 'customer' && currentUser) {
      setClientNameInput(currentUser.name);
    } else {
      setClientNameInput('');
    }
  }, [currentRole, currentUser, selectedSeat]);

  // Filter seats on the current floor, deduplicating by ID as an absolute safety measure
  const floorSeats = useMemo(() => {
    const rawFloorSeats = seats.filter(s => s.floor_id === selectedFloorId);
    
    // Deduplicate by ID
    const uniqueSeatsMap = new Map<string, Seat>();
    rawFloorSeats.forEach(s => {
      if (!uniqueSeatsMap.has(s.id)) {
        uniqueSeatsMap.set(s.id, s);
      }
    });
    
    const seatsArray = Array.from(uniqueSeatsMap.values());
    const mappedSeats: any[] = [];
    
    let hotdeskIdx = 0;
    let dedicatedIdx = 0;
    let premiumIdx = 0;
    
    seatsArray.forEach(s => {
      let coords;
      if (s.type === 'hotdesk') {
        coords = getSeatCoordinates('hotdesk', hotdeskIdx++, selectedBranchId);
      } else if (s.type === 'dedicated') {
        coords = getSeatCoordinates('dedicated', dedicatedIdx++, selectedBranchId);
      } else {
        coords = getSeatCoordinates('premium_suite', premiumIdx++, selectedBranchId);
        // Filter out seats that map to Suite P4 (officeIdx === 3, i.e., index % 4 === 3)
        if ((premiumIdx - 1) % 4 === 3) {
          return; // skip Suite P4 seats
        }
      }
      mappedSeats.push({
        ...s,
        pos_x: coords.x,
        pos_y: coords.y
      });
    });
    
    return mappedSeats;
  }, [seats, selectedFloorId, selectedBranchId]);

  // Search and Category filter logic
  const filteredSeats = useMemo(() => {
    return floorSeats.filter(seat => {
      const matchSearch = searchQuery === '' || 
        seat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (seat.occupant_name && seat.occupant_name.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchType = filterType === 'all' || 
        (filterType === 'hotdesk' && seat.type === 'hotdesk') ||
        (filterType === 'dedicated' && seat.type === 'dedicated') ||
        (filterType === 'office' && seat.type === 'premium_suite');

      return matchSearch && matchType;
    });
  }, [floorSeats, searchQuery, filterType]);

  const filteredRooms = useMemo(() => {
    return floorRooms.filter(room => {
      const matchSearch = searchQuery === '' || 
        room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchType = filterType === 'all' || 
        (filterType === 'meeting' && (room.type === 'boardroom' || room.type === 'conference')) ||
        (filterType === 'office' && room.type === 'office');

      return matchSearch && matchType;
    });
  }, [floorRooms, searchQuery, filterType]);

  // Quick stats counts
  const stats = useMemo(() => {
    const total = floorSeats.length;
    const occupied = floorSeats.filter(s => s.status === 'occupied').length;
    const reserved = floorSeats.filter(s => s.status === 'reserved').length;
    const available = floorSeats.filter(s => s.status === 'available').length;
    return { total, occupied, reserved, available };
  }, [floorSeats]);

  // Book seat action simulator
  const handleBookSeat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeat || !clientNameInput.trim()) return;

    setActionLoading(true);
    try {
      // Set to occupied using our store's fully integrated bookSeat
      const success = await bookSeat(
        selectedSeat.id,
        clientNameInput.trim(),
        selectedSeat.type,
        parseInt(durationInput)
      );

      if (success) {
        // Find updated seat in seats array
        const updated = seats.find(s => s.id === selectedSeat.id);
        if (updated) {
          const coords = getSeatCoordinates(updated.type, floorSeats.findIndex(fs => fs.id === updated.id), selectedBranchId);
          setSelectedSeat({
            ...updated,
            pos_x: coords.x,
            pos_y: coords.y
          });
        }
        setBookingSuccess(true);
        setClientNameInput('');
        setTimeout(() => setBookingSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Release/vacate seat simulator
  const handleVacateSeat = async (seatId: string) => {
    if (currentRole === 'customer') {
      toast.error('Customers are not authorized to vacate or release workstation seats.');
      return;
    }
    setActionLoading(true);
    try {
      const success = await modifySeatState(seatId, {
        status: 'available',
        occupant_name: undefined
      });

      if (success) {
        const updated = seats.find(s => s.id === seatId);
        if (updated) {
          const coords = getSeatCoordinates(updated.type, floorSeats.findIndex(fs => fs.id === updated.id), selectedBranchId);
          setSelectedSeat({
            ...updated,
            pos_x: coords.x,
            pos_y: coords.y
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Book Room action simulator
  const handleBookRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRole === 'customer') {
      toast.error('Action Restricted', {
        description: 'Room booking is restricted to administrative staff.'
      });
      return;
    }
    if (!selectedRoom || !clientNameInput.trim()) return;

    setActionLoading(true);
    try {
      const now = Date.now();
      const success = await bookRoom(
        selectedRoom.id,
        'u_client_' + Math.random().toString(36).substr(2, 5),
        clientNameInput.trim(),
        new Date(now).toISOString(),
        new Date(now + parseInt(durationInput) * 60 * 60 * 1000).toISOString()
      );

      if (success) {
        setBookingSuccess(true);
        setClientNameInput('');
        setTimeout(() => setBookingSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Cancel Room booking action simulator
  const handleCancelRoomBooking = async (roomId: string) => {
    if (currentRole === 'customer') {
      toast.error('Access Denied', {
        description: 'Customers are not authorized to release meeting room reservations.'
      });
      return;
    }
    setActionLoading(true);
    try {
      await cancelRoomBooking(roomId);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-y-auto">
      {/* Top Header Controls */}
      <header className="flex-none bg-white border-b border-slate-200 py-4 px-6 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-650 text-xs font-bold uppercase tracking-wider">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>Multi-Branch Interactive Blueprint</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 mt-1">Floor Map Hub</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time visualization of work-desks, suites, and common areas.
          </p>
        </div>

        {/* Branch & Floor Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Branch</label>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer min-w-[170px]"
            >
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Floor Level</label>
            <select
              value={selectedFloorId}
              onChange={(e) => setSelectedFloorId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer min-w-[160px]"
            >
              {branchFloors.map(f => (
                <option key={f.id} value={f.id}>{f.name} (Lvl {f.level})</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Stats Counter Row */}
      <section className="bg-white border-b border-slate-200 py-3 px-6 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex items-center gap-3.5 border-r border-slate-100 py-1">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Total Seats</p>
            <p className="text-lg font-extrabold text-slate-700">{stats.total}</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 md:border-r border-slate-100 py-1">
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-wider">Available</p>
            <p className="text-lg font-extrabold text-emerald-700">{stats.available}</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 border-r border-slate-100 py-1">
          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-indigo-650 uppercase font-bold tracking-wider">Occupied</p>
            <p className="text-lg font-extrabold text-indigo-700">{stats.occupied}</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 py-1">
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-amber-600 uppercase font-bold tracking-wider">Reserved</p>
            <p className="text-lg font-extrabold text-amber-700">{stats.reserved}</p>
          </div>
        </div>
      </section>

      {/* Main Feature Layout Grid */}
      <div className="flex-1 flex flex-col xl:flex-row min-w-0">
        
        {/* Left Side: Map Visual Canvas */}
        <div className="flex-1 p-6 md:p-8 flex flex-col min-w-0">
          
          {/* Map Filters & Search bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shadow-sm">
            
            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Spaces' },
                { id: 'hotdesk', label: 'Hotdesks' },
                { id: 'dedicated', label: 'Dedicated Desks' },
                { id: 'office', label: 'Private Offices' },
                { id: 'meeting', label: 'Meeting Rooms' }
              ].map(btn => (
                <button
                  key={btn.id}
                  onClick={() => setFilterType(btn.id)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    filterType === btn.id 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'bg-slate-50 text-slate-650 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Live Search */}
            <div className="relative md:max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search desks, rooms, tenants..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive SVG Blueprint Container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6 overflow-x-auto flex justify-center items-center relative select-none">
            <svg 
              viewBox="0 0 850 520" 
              className="w-full max-w-[850px] aspect-[850/520] text-slate-650"
            >
              <defs>
                {/* Subtle blueprint floor grid pattern */}
                <pattern id="floorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                </pattern>
                
                {/* Soft drop shadow for interactive elements */}
                <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#1e293b" floodOpacity="0.08" />
                </filter>
              </defs>

              {/* Background Grid Mesh */}
              <rect width="850" height="520" fill="url(#floorGrid)" rx="16" />

              {/* DEDICATED WALKWAY TRACK (Starts from far-left Entrance, branches to all rooms) */}
              <g id="dedicatedWalkway" className="pointer-events-none">
                {/* Entrance Walkway start */}
                <line x1="50" y1="260" x2="180" y2="260" stroke="#818cf8" strokeWidth="26" strokeOpacity="0.07" strokeLinecap="round" />
                <line x1="50" y1="260" x2="180" y2="260" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />
                
                {/* Main Horizontal Spine */}
                <line x1="180" y1="230" x2="620" y2="230" stroke="#818cf8" strokeWidth="26" strokeOpacity="0.07" strokeLinecap="round" />
                <line x1="180" y1="230" x2="620" y2="230" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />

                {/* Left Branch - Up (To Top Lounge / Hotdesks) */}
                <line x1="210" y1="230" x2="210" y2="70" stroke="#818cf8" strokeWidth="20" strokeOpacity="0.07" />
                <line x1="210" y1="230" x2="210" y2="70" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />

                {/* Left Branch - Down (To Dedicated Desks) */}
                <line x1="210" y1="230" x2="210" y2="450" stroke="#818cf8" strokeWidth="20" strokeOpacity="0.07" />
                <line x1="210" y1="230" x2="210" y2="450" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />

                {/* Center Branch - Up (To Cafe) */}
                <line x1="400" y1="230" x2="400" y2="70" stroke="#818cf8" strokeWidth="20" strokeOpacity="0.07" />
                <line x1="400" y1="230" x2="400" y2="70" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />

                {/* Center Branch - Down (To Washrooms & Lounge 2) */}
                <line x1="400" y1="230" x2="400" y2="450" stroke="#818cf8" strokeWidth="20" strokeOpacity="0.07" />
                <line x1="400" y1="230" x2="400" y2="450" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />

                {/* Right Branch - Up/Down (Offices Foyer) */}
                <line x1="605" y1="70" x2="605" y2="450" stroke="#818cf8" strokeWidth="20" strokeOpacity="0.07" />
                <line x1="605" y1="70" x2="605" y2="450" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4,4" strokeOpacity="0.4" />
                
                {/* Walkway Compass Arrow Indicators */}
                <path d="M 80 260 L 90 256 L 90 264 Z M 300 230 L 310 226 L 310 234 Z M 210 150 L 206 140 L 214 140 Z M 605 350 L 601 360 L 609 360 Z" fill="#6366f1" opacity="0.3" />
              </g>

              {/* INDIVIDUAL ROOM BOUNDARIES & SOLID BACKGROUNDS */}
              <g id="architecturalPartitions">
                {floorRooms.map(room => {
                  const isSelected = selectedRoom?.id === room.id;
                  const isOccupied = roomBookings.some(rb => rb.room_id === room.id && rb.status === 'active');
                  
                  // Compute dynamic highlight colors
                  let roomColor = "fill-slate-50 hover:fill-slate-100/70";
                  if (isOccupied) {
                    roomColor = "fill-rose-100/30 hover:fill-rose-200/40 stroke-rose-400";
                  } else {
                    if (room.type === 'office') roomColor = "fill-indigo-50/20 hover:fill-indigo-50/40";
                    if (room.type === 'boardroom' || room.type === 'conference') roomColor = "fill-violet-50/20 hover:fill-violet-50/40";
                    if (room.type === 'lounge') roomColor = "fill-amber-50/20 hover:fill-amber-50/40";
                    if (room.type === 'cafe') roomColor = "fill-rose-50/20 hover:fill-rose-50/40";
                    if (room.type === 'washrooms' && room.id === 'room-washrooms') roomColor = "fill-slate-100/50 hover:fill-slate-100/70";
                    if (room.id === 'room-print-hub') roomColor = "fill-slate-800 hover:fill-slate-700 stroke-slate-900";
                    if (room.type === 'reception') roomColor = "fill-teal-50/20 hover:fill-teal-50/40";
                  }

                  return (
                    <g 
                      key={room.id}
                      onClick={() => {
                        setSelectedSeat(null);
                        setSelectedRoom(room);
                      }}
                      className="cursor-pointer"
                    >
                      {/* Opaque Room Base backdrop */}
                      <rect 
                        x={room.x} 
                        y={room.y} 
                        width={room.w} 
                        height={room.h} 
                        className={`${roomColor} transition-colors duration-150`}
                        stroke={isOccupied ? "#ef4444" : "#475569"} 
                        strokeWidth={isSelected ? "2.5" : "1.5"}
                        strokeDasharray={room.type === 'office' || room.type === 'boardroom' ? "" : "3,1"}
                        rx="4"
                      />

                      {/* Highlight Ring for Selection */}
                      {isSelected && (
                        <rect 
                          x={room.x - 2} 
                          y={room.y - 2} 
                          width={room.w + 4} 
                          height={room.h + 4} 
                          fill="none" 
                          stroke="#6366f1" 
                          strokeWidth="2" 
                          rx="6"
                          opacity="0.8"
                        />
                      )}

                      {/* Live "IN USE" tag overlay */}
                      {isOccupied && (
                        <g className="pointer-events-none">
                          <rect 
                            x={room.x + 4} 
                            y={room.y + 4} 
                            width="28" 
                            height="8" 
                            fill="#ef4444" 
                            rx="1.5" 
                          />
                          <text 
                            x={room.x + 18} 
                            y={room.y + 10.5} 
                            textAnchor="middle" 
                            className="text-[5px] font-black fill-white"
                          >
                            IN USE
                          </text>
                        </g>
                      )}

                      {/* Text Labels inside rooms */}
                      {(() => {
                        const nameParts = (room.shortName || room.name).split(' ');
                        const isDarkRoom = room.id === 'room-print-hub';
                        const textClass = isDarkRoom 
                          ? "text-[7px] font-bold uppercase tracking-wider fill-slate-100 select-none pointer-events-none"
                          : "text-[7px] font-bold uppercase tracking-wider fill-slate-700 select-none pointer-events-none";
                        const textClassSingle = isDarkRoom 
                          ? "text-[7.5px] font-bold uppercase tracking-wider fill-slate-100 select-none pointer-events-none"
                          : "text-[7.5px] font-bold uppercase tracking-wider fill-slate-700 select-none pointer-events-none";
                        const subtextClass = isDarkRoom
                          ? "text-[5.5px] font-medium fill-slate-300"
                          : "text-[5.5px] font-medium fill-slate-400";

                        return nameParts.length > 1 ? (
                          <text 
                            x={room.x + room.w / 2} 
                            y={room.y + room.h / 2 - 4} 
                            textAnchor="middle" 
                            className={textClass}
                          >
                            <tspan x={room.x + room.w / 2} dy="0">{nameParts[0]}</tspan>
                            <tspan x={room.x + room.w / 2} dy="8.5">{nameParts[1]}</tspan>
                            <tspan x={room.x + room.w / 2} dy="8.5" className={subtextClass}>Cap: {room.capacity}</tspan>
                          </text>
                        ) : (
                          <text 
                            x={room.x + room.w / 2} 
                            y={room.y + room.h / 2 - 1.5} 
                            textAnchor="middle" 
                            className={textClassSingle}
                          >
                            <tspan x={room.x + room.w / 2} dy="0">{nameParts[0]}</tspan>
                            <tspan x={room.x + room.w / 2} dy="8.5" className={subtextClass}>Cap: {room.capacity}</tspan>
                          </text>
                        );
                      })()}
                    </g>
                  );
                })}
              </g>

              {/* DEDICATED ARCHITECTURAL FURNITURE DETAILS */}
              <g id="architecturalFurniture" className="pointer-events-none" opacity="0.7">
                {(() => {
                  if (selectedBranchId === 'b2') {
                    // Wayne Foyer furniture (Lounge top-center, Cafe top-left)
                    return (
                      <>
                        {/* Lounge centered in Alfred Social Club (x: 420, y: 60, w: 160, h: 140) -> Center at cx: 500, cy: 130 */}
                        <circle cx="500" cy="130" r="15" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
                        <path d="M 470 130 A 30 30 0 0 1 530 130" fill="none" stroke="#94a3b8" strokeWidth="3" />
                        <circle cx="500" cy="130" r="4" fill="#e2e8f0" />

                        {/* Cafe centered in Wayne Manor Dining (x: 50, y: 60, w: 130, h: 140) */}
                        <rect x="65" y="80" width="10" height="80" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" rx="1" />
                        <circle cx="85" cy="95" r="3" fill="#94a3b8" />
                        <circle cx="85" cy="115" r="3" fill="#94a3b8" />
                        <circle cx="85" cy="135" r="3" fill="#94a3b8" />
                        <circle cx="85" cy="155" r="3" fill="#94a3b8" />
                      </>
                    );
                  } else if (selectedBranchId === 'b3') {
                    // Al-Kindi Hub furniture (Lounge top-left cx:115 cy:120, Cafe top-center cx:455 cy:85/100/115/130)
                    return (
                      <>
                        {/* Lounge centered in Montmartre Art Café (x: 50, y: 60, w: 130, h: 120) */}
                        <circle cx="115" cy="120" r="15" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
                        <path d="M 85 120 A 30 30 0 0 1 145 120" fill="none" stroke="#94a3b8" strokeWidth="3" />
                        <circle cx="115" cy="120" r="4" fill="#e2e8f0" />

                        {/* Cafe centered in Rive Gauche Café (x: 420, y: 60, w: 160, h: 120) */}
                        <rect x="435" y="75" width="10" height="70" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" rx="1" />
                        <circle cx="455" cy="85" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="100" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="115" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="130" r="3" fill="#94a3b8" />
                      </>
                    );
                  } else {
                    // Stark Tower classic furniture (Lounge top-left cx:115 cy:130, Cafe top-center cx:455 cy:95/115/135/155)
                    return (
                      <>
                        <circle cx="115" cy="130" r="15" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
                        <path d="M 85 130 A 30 30 0 0 1 145 130" fill="none" stroke="#94a3b8" strokeWidth="3" />
                        <circle cx="115" cy="130" r="4" fill="#e2e8f0" />

                        <rect x="435" y="80" width="10" height="80" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" rx="1" />
                        <circle cx="455" cy="95" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="115" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="135" r="3" fill="#94a3b8" />
                        <circle cx="455" cy="155" r="3" fill="#94a3b8" />
                      </>
                    );
                  }
                })()}

                {/* Quiet Pods (bottom-left) and Print Hub (bottom-center next to Washrooms) */}
                <g stroke="#cbd5e1" strokeWidth="1" fill="none">
                  <rect x="65" y="340" width="20" height="20" rx="2" />
                  <rect x="135" y="340" width="20" height="20" rx="2" />
                  <rect x="65" y="410" width="20" height="20" rx="2" />
                  <rect x="135" y="410" width="20" height="20" rx="2" />
                  {/* Stools inside pods */}
                  <circle cx="75" cy="350" r="4" fill="#f1f5f9" />
                  <circle cx="145" cy="350" r="4" fill="#f1f5f9" />
                  <circle cx="75" cy="420" r="4" fill="#f1f5f9" />
                  <circle cx="145" cy="420" r="4" fill="#f1f5f9" />
                </g>

                {/* Print Hub copiers & paper trays */}
                <g stroke="#94a3b8" strokeWidth="1" fill="none">
                  <rect x="520" y={selectedBranchId === 'b3' ? 415 : 420} width="16" height="12" fill="#f1f5f9" rx="1.5" />
                  <rect x="524" y={selectedBranchId === 'b3' ? 411 : 416} width="8" height="4" fill="#cbd5e1" />
                  <rect x="544" y={selectedBranchId === 'b3' ? 415 : 420} width="16" height="12" fill="#f1f5f9" rx="1.5" />
                  <rect x="548" y={selectedBranchId === 'b3' ? 411 : 416} width="8" height="4" fill="#cbd5e1" />
                </g>
              </g>

              {/* WALL DIVIDERS & CORRIDORS SWINGS */}
              <g id="architecturalWalls" className="pointer-events-none">
                {/* Thick Exterior Perimeter Wall */}
                <rect x="50" y="60" width="770" height="400" fill="none" stroke="#334155" strokeWidth="3" rx="8" />

                {/* Main Entrance Green Double Glass Doors */}
                <line x1="50" y1="240" x2="35" y2="225" stroke="#10b981" strokeWidth="2.5" />
                <line x1="50" y1="280" x2="35" y2="295" stroke="#10b981" strokeWidth="2.5" />
                <path d="M 35 225 A 21.2 21.2 0 0 1 50 240 M 35 295 A 21.2 21.2 0 0 0 50 280" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />

                {/* Restrooms entry swing */}
                <path d="M 430 320 A 12 12 0 0 1 442 332" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                {/* Quiet Pods door swing */}
                <path d="M 180 370 A 15 15 0 0 1 165 355" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                {(() => {
                  if (selectedBranchId === 'b2') {
                    // Wayne Foyer Layout Walls and Doors
                    return (
                      <>
                        {/* Left Room separators */}
                        <line x1="50" y1="200" x2="180" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="50" y1="320" x2="180" y2="320" stroke="#334155" strokeWidth="2" />
                        
                        {/* Right side wall bounds of left column */}
                        <line x1="180" y1="60" x2="180" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="180" y1="320" x2="180" y2="460" stroke="#334155" strokeWidth="2" />

                        {/* Hotdesks / Dedicated Separations */}
                        <line x1="180" y1="60" x2="180" y2="90" stroke="#334155" strokeWidth="2" />
                        
                        {/* Center Column separators */}
                        <line x1="420" y1="60" x2="420" y2="200" stroke="#334155" strokeWidth="2" />

                        {/* Washrooms & lounge foyer separators */}
                        <line x1="420" y1="320" x2="420" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="580" y1="320" x2="580" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="420" y1="320" x2="580" y2="320" stroke="#334155" strokeWidth="2" />
                        <line x1="500" y1="320" x2="500" y2="460" stroke="#334155" strokeWidth="2" />
                        {/* Printing hub thin partition */}
                        <line x1="500" y1="400" x2="580" y2="400" stroke="#334155" strokeWidth="1.5" strokeDasharray="3,1" />

                        {/* Right Column Separators */}
                        <line x1="620" y1="60" x2="620" y2="200" stroke="#334155" strokeWidth="2" />
                        
                        {/* Boardroom left wall with physical door gap */}
                        <line x1="620" y1="260" x2="620" y2="330" stroke="#334155" strokeWidth="2" />
                        <line x1="620" y1="354" x2="620" y2="460" stroke="#334155" strokeWidth="2" />
                        
                        {/* Private Suites Partitions */}
                        <line x1="680" y1="60" x2="680" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="720" y1="60" x2="720" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="780" y1="60" x2="780" y2="200" stroke="#334155" strokeWidth="1.5" />
                        
                        {/* Bottom wall of Private Suites P1 - P4 with door gaps */}
                        <line x1="620" y1="200" x2="630" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="650" y1="200" x2="680" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="705" y1="200" x2="720" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="750" y1="200" x2="780" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="805" y1="200" x2="820" y2="200" stroke="#334155" strokeWidth="2" />

                        {/* Conference Rooms left wall with physical door gaps */}
                        <line x1="730" y1="260" x2="730" y2="298" stroke="#334155" strokeWidth="2" />
                        <line x1="730" y1="322" x2="730" y2="398" stroke="#334155" strokeWidth="2" />
                        <line x1="730" y1="422" x2="730" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="730" y1="360" x2="820" y2="360" stroke="#334155" strokeWidth="1.5" />

                        {/* Top Cafe/Lounge door swings (Cafe is left, Lounge is right) */}
                        <path d="M 160 200 A 15 15 0 0 0 175 185" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        <path d="M 430 200 A 15 15 0 0 0 445 185" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Suite P1 - P4 physical swinging doors & arcs */}
                        <line x1="630" y1="200" x2="642" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 650 200 A 20 20 0 0 0 630 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="685" y1="200" x2="697" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 705 200 A 20 20 0 0 0 685 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="730" y1="200" x2="742" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 750 200 A 20 20 0 0 0 730 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="785" y1="200" x2="797" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 805 200 A 20 20 0 0 0 785 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />

                        {/* Boardroom door swing */}
                        <line x1="620" y1="354" x2="603" y2="337" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 620 330 A 24 24 0 0 0 596 354" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        {/* Conference Rooms door swings */}
                        <line x1="730" y1="298" x2="718" y2="310" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 706 298 A 24 24 0 0 0 730 322" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        <line x1="730" y1="398" x2="718" y2="410" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 706 398 A 24 24 0 0 0 730 422" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />
                      </>
                    );
                  } else if (selectedBranchId === 'b3') {
                    // Al-Kindi Hub Layout Walls and Doors
                    return (
                      <>
                        {/* Left Room separators */}
                        <line x1="50" y1="180" x2="180" y2="180" stroke="#334155" strokeWidth="2" />
                        <line x1="50" y1="320" x2="180" y2="320" stroke="#334155" strokeWidth="2" />
                        
                        {/* Right side wall bounds of left column */}
                        <line x1="180" y1="60" x2="180" y2="180" stroke="#334155" strokeWidth="2" />
                        <line x1="180" y1="320" x2="180" y2="460" stroke="#334155" strokeWidth="2" />

                        {/* Hotdesks / Dedicated Separations */}
                        <line x1="180" y1="60" x2="180" y2="90" stroke="#334155" strokeWidth="2" />
                        
                        {/* Center Column separators */}
                        <line x1="420" y1="60" x2="420" y2="180" stroke="#334155" strokeWidth="2" />

                        {/* Washrooms & lounge foyer separators (Taller: y: 300 to 460) */}
                        <line x1="420" y1="300" x2="420" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="580" y1="300" x2="580" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="420" y1="300" x2="580" y2="300" stroke="#334155" strokeWidth="2" />
                        <line x1="500" y1="300" x2="500" y2="460" stroke="#334155" strokeWidth="2" />
                        {/* Printing hub thin partition */}
                        <line x1="500" y1="390" x2="580" y2="390" stroke="#334155" strokeWidth="1.5" strokeDasharray="3,1" />

                        {/* Right Column Separators */}
                        <line x1="620" y1="60" x2="620" y2="200" stroke="#334155" strokeWidth="2" />
                        
                        {/* Swapped meeting rooms! Left is Conf C1/C2, Right is Boardroom. Middle partition at x: 730 */}
                        {/* Conference Rooms left wall with physical door gaps */}
                        <line x1="620" y1="260" x2="620" y2="298" stroke="#334155" strokeWidth="2" />
                        <line x1="620" y1="322" x2="620" y2="398" stroke="#334155" strokeWidth="2" />
                        <line x1="620" y1="422" x2="620" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="620" y1="360" x2="730" y2="360" stroke="#334155" strokeWidth="1.5" />
                        
                        {/* Boardroom left wall with physical door gap (now at x: 730) */}
                        <line x1="730" y1="260" x2="730" y2="330" stroke="#334155" strokeWidth="2" />
                        <line x1="730" y1="354" x2="730" y2="460" stroke="#334155" strokeWidth="2" />

                        {/* Private Suites Partitions */}
                        <line x1="665" y1="60" x2="665" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="710" y1="60" x2="710" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="765" y1="60" x2="765" y2="200" stroke="#334155" strokeWidth="1.5" />
                        
                        {/* Bottom wall of Private Suites P1 - P4 with door gaps */}
                        <line x1="620" y1="200" x2="625" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="645" y1="200" x2="670" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="690" y1="200" x2="720" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="740" y1="200" x2="775" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="795" y1="200" x2="820" y2="200" stroke="#334155" strokeWidth="2" />

                        {/* Top Cafe/Lounge door swings (Lounge left, Cafe right) */}
                        <path d="M 160 180 A 15 15 0 0 0 175 165" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        <path d="M 430 180 A 15 15 0 0 0 445 165" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Suite P1 - P4 physical swinging doors & arcs */}
                        <line x1="625" y1="200" x2="637" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 645 200 A 20 20 0 0 0 625 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="670" y1="200" x2="682" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 690 200 A 20 20 0 0 0 670 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="720" y1="200" x2="732" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 740 200 A 20 20 0 0 0 720 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="775" y1="200" x2="787" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 795 200 A 20 20 0 0 0 775 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />

                        {/* Swapped Meeting Rooms Doors */}
                        {/* Conference Room C1 door swing */}
                        <line x1="620" y1="298" x2="603" y2="310" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 596 298 A 24 24 0 0 0 620 322" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        {/* Conference Room C2 door swing */}
                        <line x1="620" y1="398" x2="603" y2="410" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 596 398 A 24 24 0 0 0 620 422" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        {/* Boardroom door swing (swapped to x: 730) */}
                        <line x1="730" y1="354" x2="713" y2="337" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 730 330 A 24 24 0 0 0 706 354" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />
                      </>
                    );
                  } else {
                    // Stark Tower (b1) Classic Layout Walls and Doors
                    return (
                      <>
                        {/* Left Room separators */}
                        <line x1="50" y1="200" x2="180" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="50" y1="320" x2="180" y2="320" stroke="#334155" strokeWidth="2" />
                        
                        {/* Right side wall bounds of left column */}
                        <line x1="180" y1="60" x2="180" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="180" y1="320" x2="180" y2="460" stroke="#334155" strokeWidth="2" />

                        {/* Hotdesks / Dedicated Separations */}
                        <line x1="180" y1="60" x2="180" y2="90" stroke="#334155" strokeWidth="2" />
                        
                        {/* Center Column separators */}
                        <line x1="420" y1="60" x2="420" y2="200" stroke="#334155" strokeWidth="2" />

                        {/* Washrooms & lounge foyer separators */}
                        <line x1="420" y1="320" x2="420" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="580" y1="320" x2="580" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="420" y1="320" x2="580" y2="320" stroke="#334155" strokeWidth="2" />
                        <line x1="500" y1="320" x2="500" y2="460" stroke="#334155" strokeWidth="2" />
                        {/* Printing hub thin partition */}
                        <line x1="500" y1="400" x2="580" y2="400" stroke="#334155" strokeWidth="1.5" strokeDasharray="3,1" />

                        {/* Right Column Separators */}
                        <line x1="620" y1="60" x2="620" y2="200" stroke="#334155" strokeWidth="2" />
                        
                        {/* Boardroom left wall with physical door gap */}
                        <line x1="620" y1="260" x2="620" y2="330" stroke="#334155" strokeWidth="2" />
                        <line x1="620" y1="354" x2="620" y2="460" stroke="#334155" strokeWidth="2" />
                        
                        {/* Private Suites Partitions */}
                        <line x1="670" y1="60" x2="670" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="720" y1="60" x2="720" y2="200" stroke="#334155" strokeWidth="1.5" />
                        <line x1="770" y1="60" x2="770" y2="200" stroke="#334155" strokeWidth="1.5" />
                        
                        {/* Bottom wall of Private Suites P1 - P4 with door gaps */}
                        <line x1="620" y1="200" x2="625" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="645" y1="200" x2="675" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="695" y1="200" x2="725" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="745" y1="200" x2="775" y2="200" stroke="#334155" strokeWidth="2" />
                        <line x1="795" y1="200" x2="820" y2="200" stroke="#334155" strokeWidth="2" />

                        {/* Conference Rooms left wall with physical door gaps */}
                        <line x1="710" y1="260" x2="710" y2="298" stroke="#334155" strokeWidth="2" />
                        <line x1="710" y1="322" x2="710" y2="398" stroke="#334155" strokeWidth="2" />
                        <line x1="710" y1="422" x2="710" y2="460" stroke="#334155" strokeWidth="2" />
                        <line x1="710" y1="360" x2="820" y2="360" stroke="#334155" strokeWidth="1.5" />

                        {/* Top Lounge Door swing */}
                        <path d="M 160 200 A 15 15 0 0 0 175 185" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
                        
                        {/* Cafe Door swing */}
                        <path d="M 430 200 A 15 15 0 0 0 445 185" fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Suite P1 - P4 physical swinging doors & arcs */}
                        <line x1="625" y1="200" x2="637" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 645 200 A 20 20 0 0 0 625 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="675" y1="200" x2="687" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 695 200 A 20 20 0 0 0 675 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="725" y1="200" x2="737" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 745 200 A 20 20 0 0 0 725 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        
                        <line x1="775" y1="200" x2="787" y2="188" stroke="#334155" strokeWidth="1.2" />
                        <path d="M 795 200 A 20 20 0 0 0 775 180" fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />

                        {/* Boardroom door swing */}
                        <line x1="620" y1="354" x2="603" y2="337" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 620 330 A 24 24 0 0 0 596 354" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        {/* Conference Room C1 door swing */}
                        <line x1="710" y1="298" x2="698" y2="310" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 686 298 A 24 24 0 0 0 710 322" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />

                        {/* Conference Room C2 door swing */}
                        <line x1="710" y1="398" x2="698" y2="410" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 686 398 A 24 24 0 0 0 710 422" fill="none" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="2,2" />
                      </>
                    );
                  }
                })()}
              </g>

              {/* HOTDESKS & DEDICATED DESK GRAPHICS (Dynamic CAD islands based on active branch) */}
              <g id="workstationFurniture" className="pointer-events-none">
                {(() => {
                  const hotdeskClusters = selectedBranchId === 'b2' 
                    ? [240, 280, 320, 360] 
                    : selectedBranchId === 'b3'
                    ? [280, 320]
                    : [260, 300, 340]; // b1

                  const gapClusters = selectedBranchId === 'b2'
                    ? []
                    : selectedBranchId === 'b3'
                    ? [440, 480, 520]
                    : [440, 520]; // b1

                  const dedicatedClusters = selectedBranchId === 'b2'
                    ? [280, 320]
                    : selectedBranchId === 'b3'
                    ? [240, 280, 320, 360]
                    : [260, 300, 340]; // b1

                  return (
                    <>
                      {/* 1. Hotdesks Islands (3 rows high, 40x70) */}
                      {hotdeskClusters.map((cx, idx) => (
                        <g key={`hi-${cx}-${idx}`}>
                          <rect x={cx - 20} y={95} width={40} height={70} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" rx="2" />
                          <line x1={cx} y1={95} x2={cx} y2={165} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={118} x2={cx + 20} y2={118} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={142} x2={cx + 20} y2={142} stroke="#cbd5e1" strokeWidth="1" />
                        </g>
                      ))}

                      {/* 2. Gap Hotdesks Islands (2 rows high, 40x50) */}
                      {gapClusters.map((cx, idx) => (
                        <g key={`gi-${cx}-${idx}`}>
                          <rect x={cx - 20} y={260} width={40} height={50} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" rx="2" />
                          <line x1={cx} y1={285} x2={cx} y2={285} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx} y1={260} x2={cx} y2={310} stroke="#cbd5e1" strokeWidth="1" />
                        </g>
                      ))}

                      {/* 3. Dedicated Desks Islands (5 rows high, 40x100) */}
                      {dedicatedClusters.map((cx, idx) => (
                        <g key={`di-${cx}-${idx}`}>
                          <rect x={cx - 20} y={280} width={40} height={100} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" rx="2" />
                          <line x1={cx} y1={280} x2={cx} y2={380} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={303} x2={cx + 20} y2={303} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={321} x2={cx + 20} y2={321} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={339} x2={cx + 20} y2={339} stroke="#cbd5e1" strokeWidth="1" />
                          <line x1={cx - 20} y1={357} x2={cx + 20} y2={357} stroke="#cbd5e1" strokeWidth="1" />
                        </g>
                      ))}
                    </>
                  );
                })()}
              </g>

              {/* INDIVIDUAL DESKS / SEATS OVERLAYS (Interactive circles) */}
              <g id="interactiveDesks">
                {filteredSeats.map((seat) => {
                  const isSelected = selectedSeat?.id === seat.id;
                  
                  let ringColor = "stroke-slate-400 fill-white";
                  let dotColor = "fill-emerald-500";
                  
                  if (seat.status === 'occupied') {
                    ringColor = "stroke-indigo-400 fill-indigo-50";
                    dotColor = "fill-indigo-600";
                  } else if (seat.status === 'reserved') {
                    ringColor = "stroke-amber-400 fill-amber-50";
                    dotColor = "fill-amber-500";
                  } else if (seat.status === 'maintenance') {
                    ringColor = "stroke-rose-450 fill-rose-50";
                    dotColor = "fill-rose-500";
                  }

                  return (
                    <g
                      key={seat.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRoom(null);
                        setSelectedSeat(seat);
                      }}
                      className="cursor-pointer"
                      filter="url(#softShadow)"
                    >
                      {/* Selection Aura */}
                      {isSelected && (
                        <circle 
                          cx={seat.pos_x} 
                          cy={seat.pos_y} 
                          r="12" 
                          fill="none" 
                          stroke="#6366f1" 
                          strokeWidth="2.5" 
                          className="animate-ping-slow"
                        />
                      )}

                      {/* Main Desk Node */}
                      <circle
                        cx={seat.pos_x}
                        cy={seat.pos_y}
                        r={isSelected ? "7.5" : "6.5"}
                        className={`${ringColor} transition-all duration-200`}
                        strokeWidth={isSelected ? "2" : "1.5"}
                      />

                      {/* Center status core dot */}
                      <circle
                        cx={seat.pos_x}
                        cy={seat.pos_y}
                        r="2.5"
                        className={dotColor}
                      />
                    </g>
                  );
                })}
              </g>

            </svg>

            {/* Float Canvas Helper Note */}
            <div className="absolute bottom-4 left-4 bg-slate-900/90 text-white text-[10px] py-1 px-2.5 rounded-md font-medium tracking-wide flex items-center gap-1.5 backdrop-blur-sm shadow-md">
              <Compass className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
              <span>Main Entrance on far-left leads straight to all zones</span>
            </div>
          </div>
        </div>

        {/* Right Side: Sidebar Interactive Details Panel */}
        <aside className="w-full xl:w-96 flex-none bg-white border-t xl:border-t-0 xl:border-l border-slate-200 p-6 flex flex-col gap-6 shadow-2xl xl:shadow-none min-h-[500px]">
          
          {/* Details header */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-450 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span>Workspace Inspector</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Select any workstation desk or private suite on the map grid.
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-between">
            {/* Case 1: Active Seat Selection Inspector */}
            {selectedSeat ? (
              <div className="space-y-6">
                
                {/* Space Banner Card */}
                <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-150">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                      selectedSeat.type === 'hotdesk' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : selectedSeat.type === 'dedicated'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-violet-50 text-violet-700 border border-violet-200'
                    }`}>
                      {selectedSeat.type === 'hotdesk' ? 'Hotdesk' : selectedSeat.type === 'dedicated' ? 'Dedicated Desk' : 'Premium Suite'}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                      selectedSeat.status === 'available' ? 'text-emerald-600' : 'text-indigo-650'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${selectedSeat.status === 'available' ? 'bg-emerald-500' : 'bg-indigo-600'}`} />
                      {selectedSeat.status}
                    </span>
                  </div>
                  
                  <h4 className="text-lg font-black text-slate-800 mt-2.5">
                    Workstation {selectedSeat.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Floor: {activeFloor?.name || 'Main Level'} ({activeBranch?.name})
                  </p>
                  
                  <div className="flex items-center gap-1.5 mt-4 text-xs font-bold text-slate-650">
                    <DollarSignIcon className="w-3.5 h-3.5 text-slate-450" />
                    <span>${selectedSeat.hourly_rate.toFixed(2)}/hour usage rate</span>
                  </div>
                </div>

                {/* Occupant Details Card */}
                {selectedSeat.status === 'occupied' ? (
                  <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                        {selectedSeat.occupant_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="text-[9px] text-indigo-600 font-bold uppercase tracking-wider">Assigned Occupant</p>
                        <h5 className="text-sm font-extrabold text-slate-850 truncate">{selectedSeat.occupant_name}</h5>
                      </div>
                    </div>

                    {activeSeatBooking && (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium pt-1">
                        <ClockIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Available again: <strong>{new Date(activeSeatBooking.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong></span>
                      </div>
                    )}

                    {currentRole !== 'customer' && (
                      <button
                        disabled={actionLoading}
                        onClick={() => handleVacateSeat(selectedSeat.id)}
                        className="w-full bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-200 hover:border-rose-300 font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 mt-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Release & Vacate Seat</span>
                      </button>
                    )}
                  </div>
                ) : currentRole === 'customer' && selectedSeat.status !== 'available' ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-xs text-center font-semibold leading-normal">
                    This seat is currently {selectedSeat.status}. Please select a green (available) seat to make a reservation.
                  </div>
                ) : (
                  /* Form to Book Seat Simulator */
                  <form onSubmit={handleBookSeat} className="bg-white p-4.5 rounded-xl border border-slate-200 space-y-4 shadow-sm">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{currentRole === 'customer' ? 'Reserve This Seat' : 'Simulate Seat Check-In'}</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide block mb-1">
                          {currentRole === 'customer' ? 'Your Name' : 'Client / Member Name'}
                        </label>
                        <input
                          required
                          type="text"
                          value={clientNameInput}
                          onChange={(e) => setClientNameInput(e.target.value)}
                          placeholder="e.g. Liam Gallagher"
                          readOnly={currentRole === 'customer'}
                          className={`w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                            currentRole === 'customer' ? 'bg-slate-50 text-slate-600 cursor-not-allowed' : ''
                          }`}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide block mb-1">
                          Duration (Hours)
                        </label>
                        <select
                          value={durationInput}
                          onChange={(e) => setDurationInput(e.target.value)}
                          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                        >
                          <option value="2">2 Hours</option>
                          <option value="4">Half Day - 4 Hours</option>
                          <option value="8">Full Day - 8 Hours</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading || !clientNameInput.trim()}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{currentRole === 'customer' ? 'Confirm My Reservation' : 'Confirm Direct Booking'}</span>
                    </button>

                    {bookingSuccess && (
                      <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 text-[10px] font-bold flex items-center gap-1.5 justify-center animate-fade-in">
                        <Check className="w-3.5 h-3.5" />
                        <span>{currentRole === 'customer' ? 'Seat reserved successfully!' : 'Seat assigned successfully.'}</span>
                      </div>
                    )}
                  </form>
                )}

                {/* Amenities List */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Desk Standard Inclusions</h5>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5 text-slate-650 text-xs">
                      <Wifi className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>1 Gbps Fiber WiFi</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-650 text-xs">
                      <Coffee className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>Free Café Access</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-650 text-xs">
                      <Tv className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>Desk Power Hub</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-650 text-xs">
                      <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>CCTV Monitored</span>
                    </div>
                  </div>
                </div>

              </div>
            ) : selectedRoom ? (
              /* Case 2: Active Room Selection Inspector */
              <div className="space-y-6">
                
                {/* Room Banner Card */}
                <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-150">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                    selectedRoom.type === 'office' 
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                      : selectedRoom.type === 'boardroom' || selectedRoom.type === 'conference'
                      ? 'bg-violet-50 text-violet-700 border border-violet-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {selectedRoom.type.toUpperCase()} AREA
                  </span>
                  
                  <h4 className="text-lg font-black text-slate-800 mt-2.5">
                    {selectedRoom.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Floor: {activeFloor?.name || 'Main Level'} ({activeBranch?.name})
                  </p>
                  
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                    {selectedRoom.description}
                  </p>
                </div>

                {/* Capacity Counter */}
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-150">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-450" />
                    <span className="text-xs text-slate-650 font-bold">Max Room Occupancy</span>
                  </div>
                  <span className="text-sm font-black text-slate-800">{selectedRoom.capacity} People</span>
                </div>

                {/* Booking Availability & Direct Form */}
                {(() => {
                  const activeRoomBooking = roomBookings.find(rb => rb.room_id === selectedRoom.id && rb.status === 'active');
                  
                  if (activeRoomBooking) {
                    return (
                      <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-bold shrink-0">
                            {activeRoomBooking.user_name?.charAt(0) || 'R'}
                          </div>
                          <div>
                            <p className="text-[9px] text-rose-600 font-bold uppercase tracking-wider font-extrabold">Occupied By</p>
                            <h5 className="text-sm font-black text-slate-800 truncate">{activeRoomBooking.user_name}</h5>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-650 font-semibold pt-1 border-t border-rose-100/50 mt-1">
                          <ClockIcon className="w-3.5 h-3.5 text-slate-450" />
                          <span>Available again at: <strong>{new Date(activeRoomBooking.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong></span>
                        </div>

                        {currentRole !== 'customer' && (
                          <button
                            disabled={actionLoading}
                            onClick={() => handleCancelRoomBooking(selectedRoom.id)}
                            className="w-full bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-200 hover:border-rose-350 font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 mt-2 shadow-sm"
                          >
                            <X className="w-4 h-4" />
                            <span>End Room Reservation</span>
                          </button>
                        )}
                      </div>
                    );
                  }

                  // Non-bookable spaces like washrooms, lounges, cafe, quiet focus pods, reception and print hub
                  if (
                    selectedRoom.type === 'washrooms' || 
                    selectedRoom.type === 'lounge' || 
                    selectedRoom.type === 'cafe' || 
                    selectedRoom.type === 'reception' ||
                    selectedRoom.id === 'room-quiet-pods' ||
                    selectedRoom.id === 'room-print-hub'
                  ) {
                    let desc = "This is a common shared area and is not bookable.";
                    if (selectedRoom.type === 'washrooms' && selectedRoom.id === 'room-washrooms') {
                      desc = "This is a common shared restroom and is not bookable. It is open to all workspace members.";
                    } else if (selectedRoom.id === 'room-print-hub') {
                      desc = "This is a self-service printing & document copy hub and is not bookable. Available to all members via secure keycard release.";
                    } else if (selectedRoom.type === 'reception') {
                      desc = "This is the main welcome reception foyer and is not bookable.";
                    } else if (selectedRoom.type === 'cafe') {
                      desc = "This is a shared community café and kitchen bar. It is open for walk-ins and not subject to private reservations.";
                    } else if (selectedRoom.type === 'lounge') {
                      desc = "This is an informal community collaboration lounge. Open to all members for spontaneous conversations and breaks.";
                    } else if (selectedRoom.id === 'room-quiet-pods') {
                      desc = "These are first-come, first-served soundproof focus cubicles. They are open for all members and do not require reservations.";
                    }

                    return (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs text-center font-medium leading-normal">
                        {desc}
                      </div>
                    );
                  }

                  if (currentRole === 'customer') {
                    return (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs text-center font-medium leading-normal">
                        Room booking is restricted to administrative staff. Workspace customers can only reserve individual seats.
                      </div>
                    );
                  }

                  // Available room booking form
                  return (
                    <form onSubmit={handleBookRoom} className="bg-white p-4.5 rounded-xl border border-slate-200 space-y-4 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Sparkles className="w-4 h-4 text-emerald-500" />
                        <span>Reserve this Space</span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide block mb-1">
                            Client / Member Name
                          </label>
                          <input
                            required
                            type="text"
                            value={clientNameInput}
                            onChange={(e) => setClientNameInput(e.target.value)}
                            placeholder="e.g. Diana Prince"
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide block mb-1">
                            Duration (Hours)
                          </label>
                          <select
                            value={durationInput}
                            onChange={(e) => setDurationInput(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                          >
                            <option value="1">1 Hour</option>
                            <option value="2">2 Hours</option>
                            <option value="4">Half Day - 4 Hours</option>
                            <option value="8">Full Day - 8 Hours</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading || !clientNameInput.trim()}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Confirm Room Reservation</span>
                      </button>

                      {bookingSuccess && (
                        <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 text-[10px] font-bold flex items-center gap-1.5 justify-center animate-fade-in">
                          <Check className="w-3.5 h-3.5" />
                          <span>Room reserved successfully.</span>
                        </div>
                      )}
                    </form>
                  );
                })()}

                {/* Room Amenities list */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Amenities Available</h5>
                  <div className="flex flex-col gap-1.5">
                    {selectedRoom.amenities.map((am: string, index: number) => (
                      <div key={index} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0" />
                        <span>{am}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Standard Safety Note */}
                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex gap-2.5 items-start">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
                    This space requires standard corporate keycard authorization for entry. Common walkways are completely clear of physical hazards.
                  </p>
                </div>

              </div>
            ) : (
              /* Case 3: Empty Inspector State */
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                <Compass className="w-10 h-10 text-slate-350 animate-bounce-slow" />
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mt-4">Inspect a Zone</h4>
                <p className="text-[11px] text-slate-400 max-w-[200px] mt-1.5 leading-relaxed">
                  Click any desk point, glass suite, social cafe, or washroom to open live details and direct simulators.
                </p>
              </div>
            )}

            {/* Quick Walkway Routing Note */}
            <div className="mt-8 pt-4 border-t border-slate-150">
              <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-650 uppercase tracking-wide">
                <Activity className="w-3.5 h-3.5" />
                <span>Walkway Safety Standards</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed mt-1">
                The highlighted track starts immediately at the main entrance, routes through reception, and connects all rooms directly to ensure clear, obstruction-free physical flow.
              </p>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}

// Inline DollarIcon SVG to avoid lucide imports collision
function DollarSignIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <line x1="12" y1="1" x2="12" y2="23"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  );
}

// Inline ClockIcon SVG
function ClockIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  );
}
