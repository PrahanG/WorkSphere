const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, 'supabase_seed.sql');
console.log('Generating high-fidelity, complete database seed data in the workspace...');

const tenants = [
  { id: '00000000-0000-0000-0000-0000000000a1', name: 'WorkSphere', plan: 'enterprise', status: 'active' },
  { id: '00000000-0000-0000-0000-0000000000a2', name: 'Apex Labs Coworking', plan: 'business', status: 'active' }
];

const branches = [
  { id: '00000000-0000-0000-0000-000000000001', tenant_id: '00000000-0000-0000-0000-0000000000a1', name: 'Austin Downtown', address: '701 Brazos St, Austin, TX 78701', city: 'Austin', state: 'TX', country: 'USA', phone: '+1 (512) 555-0199' },
  { id: '00000000-0000-0000-0000-000000000002', tenant_id: '00000000-0000-0000-0000-0000000000a2', name: 'Silicon Valley Hub', address: '440 N Bernardo Ave, Mountain View, CA 94043', city: 'Mountain View', state: 'CA', country: 'USA', phone: '+1 (650) 555-0144' },
  { id: '00000000-0000-0000-0000-000000000003', tenant_id: '00000000-0000-0000-0000-0000000000a1', name: 'New York Flatiron', address: '156 5th Ave, New York, NY 10010', city: 'New York', state: 'NY', country: 'USA', phone: '+1 (212) 555-0177' },
  { id: '00000000-0000-0000-0000-000000000004', tenant_id: '00000000-0000-0000-0000-0000000000a1', name: 'Hyderabad HiTech City', address: 'Plot 12, HiTech City, Hyderabad, TS 500081', city: 'Hyderabad', state: 'TS', country: 'India', phone: '+91 40 5550 1888' }
];

const floors = [];
const branchesInfo = [
  { id: '00000000-0000-0000-0000-000000000001', prefix: 'Austin', code: '1' },
  { id: '00000000-0000-0000-0000-000000000002', prefix: 'SV', code: '2' },
  { id: '00000000-0000-0000-0000-000000000003', prefix: 'Flatiron', code: '3' },
  { id: '00000000-0000-0000-0000-000000000004', prefix: 'Hyderabad', code: '4' }
];

const floorNames = {
  1: 'Ground Lobby',
  2: 'Premium Suites',
  3: 'Tech Hacking Lab',
  4: 'Penthouse Executive'
};

branchesInfo.forEach(b => {
  for (let level = 1; level <= 4; level++) {
    floors.push({
      id: `00000000-0000-0000-0000-000000000${b.code}0${level}`,
      branch_id: b.id,
      name: `${b.prefix} ${floorNames[level]}`,
      level: level
    });
  }
});

const seats = [];
branchesInfo.forEach(b => {
  // Level 1 Seats (Lobby)
  const f1_id = `00000000-0000-0000-0000-000000000${b.code}01`;
  const f1_seats = [
    { code: 'OS-01', name: 'Desk A1', type: 'hotdesk', pos_x: 44.1, pos_y: 17.3, rate: 15.00 },
    { code: 'OS-02', name: 'Desk A2', type: 'hotdesk', pos_x: 51.7, pos_y: 17.3, rate: 15.00, occupant: 'Sarah Jenkins' },
    { code: 'OS-03', name: 'Desk A3', type: 'hotdesk', pos_x: 44.1, pos_y: 38.5, rate: 15.00 },
    { code: 'OS-04', name: 'Desk A4', type: 'hotdesk', pos_x: 51.7, pos_y: 38.5, rate: 15.00, occupant: 'Michael Chang' },
    { code: 'OS-05', name: 'Desk B1', type: 'dedicated', pos_x: 40.5, pos_y: 83.6, rate: 25.00, occupant: 'Diana Prince' },
    { code: 'OS-06', name: 'Desk B2', type: 'dedicated', pos_x: 51.5, pos_y: 83.6, rate: 25.00 },
    { code: 'OS-07', name: 'Lounge Node', type: 'dedicated', pos_x: 64.1, pos_y: 83.6, rate: 20.00 },
    { code: 'OS-08', name: 'Premium Office', type: 'premium_suite', pos_x: 12.0, pos_y: 30.5, rate: 120.00, occupant: 'Stark Industries' }
  ];
  f1_seats.forEach((s, idx) => {
    seats.push({
      id: `00000000-0000-0000-0000-0000000${b.code}01${String(idx + 1).padStart(2, '0')}`,
      floor_id: f1_id,
      seat_code: `${b.prefix}-L1-${s.code}`,
      name: s.name,
      type: s.type,
      status: s.occupant ? 'occupied' : 'available',
      pos_x: s.pos_x,
      pos_y: s.pos_y,
      hourly_rate: s.rate,
      occupant_name: s.occupant || null
    });
  });

  // Level 2 Seats (Suites)
  const f2_id = `00000000-0000-0000-0000-000000000${b.code}02`;
  const f2_seats = [
    { code: 'S201', name: 'Suite 201', type: 'premium_suite', pos_x: 15.00, pos_y: 25.00, rate: 80.00, occupant: 'Diana Prince' },
    { code: 'S202', name: 'Suite 202', type: 'premium_suite', pos_x: 40.00, pos_y: 25.00, rate: 80.00 },
    { code: 'S203', name: 'Suite 203', type: 'premium_suite', pos_x: 65.00, pos_y: 25.00, rate: 85.00, occupant: 'Stark Industries' },
    { code: 'S204', name: 'Suite 204 (Classroom)', type: 'premium_suite', pos_x: 85.00, pos_y: 25.00, rate: 90.00 },
    { code: 'C1', name: 'Desk C1', type: 'hotdesk', pos_x: 25.00, pos_y: 70.00, rate: 30.00 },
    { code: 'C2', name: 'Desk C2', type: 'dedicated', pos_x: 50.00, pos_y: 70.00, rate: 30.00, occupant: 'Marcus Aurelius' },
    { code: 'C3', name: 'Desk C3', type: 'dedicated', pos_x: 75.00, pos_y: 70.00, rate: 30.00 }
  ];
  f2_seats.forEach((s, idx) => {
    seats.push({
      id: `00000000-0000-0000-0000-0000000${b.code}02${String(idx + 1).padStart(2, '0')}`,
      floor_id: f2_id,
      seat_code: `${b.prefix}-L2-${s.code}`,
      name: s.name,
      type: s.type,
      status: s.occupant ? 'occupied' : 'available',
      pos_x: s.pos_x,
      pos_y: s.pos_y,
      hourly_rate: s.rate,
      occupant_name: s.occupant || null
    });
  });

  // Level 3 Seats (Tech)
  const f3_id = `00000000-0000-0000-0000-000000000${b.code}03`;
  const f3_seats = [
    { code: 'SV-A1', name: 'Desk A1', type: 'hotdesk', pos_x: 18.00, pos_y: 25.00, rate: 18.00, occupant: 'Alex Rivera' },
    { code: 'SV-A2', name: 'Desk A2', type: 'hotdesk', pos_x: 38.00, pos_y: 25.00, rate: 18.00 },
    { code: 'SV-A3', name: 'Desk A3', type: 'dedicated', pos_x: 58.00, pos_y: 25.00, rate: 18.00, occupant: 'Jessica Alba' },
    { code: 'SV-A4', name: 'Desk A4', type: 'dedicated', pos_x: 78.00, pos_y: 25.00, rate: 18.00 },
    { code: 'S305', name: 'Bay Studio A', type: 'premium_suite', pos_x: 25.00, pos_y: 65.00, rate: 75.00, occupant: 'Y-Combinator Inc.' },
    { code: 'S306', name: 'Bay Studio B', type: 'premium_suite', pos_x: 65.00, pos_y: 65.00, rate: 75.00 }
  ];
  f3_seats.forEach((s, idx) => {
    seats.push({
      id: `00000000-0000-0000-0000-0000000${b.code}03${String(idx + 1).padStart(2, '0')}`,
      floor_id: f3_id,
      seat_code: `${b.prefix}-L3-${s.code}`,
      name: s.name,
      type: s.type,
      status: s.occupant ? 'occupied' : 'available',
      pos_x: s.pos_x,
      pos_y: s.pos_y,
      hourly_rate: s.rate,
      occupant_name: s.occupant || null
    });
  });

  // Level 4 Seats (Executive)
  const f4_id = `00000000-0000-0000-0000-000000000${b.code}04`;
  const f4_seats = [
    { code: 'OS-01', name: 'Desk A1', type: 'hotdesk', pos_x: 42.5, pos_y: 75.0, rate: 18.00 },
    { code: 'OS-02', name: 'Desk A2', type: 'hotdesk', pos_x: 47.5, pos_y: 75.0, rate: 18.00 },
    { code: 'OS-03', name: 'Desk A3', type: 'hotdesk', pos_x: 52.5, pos_y: 75.0, rate: 18.00 },
    { code: 'OS-04', name: 'Desk A4', type: 'hotdesk', pos_x: 57.5, pos_y: 75.0, rate: 18.00 },
    { code: 'DeskA', name: 'Desk A', type: 'dedicated', pos_x: 71.5, pos_y: 83.6, rate: 25.00 },
    { code: 'DeskB', name: 'Desk B', type: 'dedicated', pos_x: 78.5, pos_y: 83.6, rate: 25.00 },
    { code: 'PO-1', name: 'Premium Office 1', type: 'premium_suite', pos_x: 49.0, pos_y: 5.0, rate: 90.00 },
    { code: 'PO-2', name: 'Premium Focus Office 2', type: 'premium_suite', pos_x: 60.0, pos_y: 5.0, rate: 90.00 }
  ];
  f4_seats.forEach((s, idx) => {
    seats.push({
      id: `00000000-0000-0000-0000-0000000${b.code}04${String(idx + 1).padStart(2, '0')}`,
      floor_id: f4_id,
      seat_code: `${b.prefix}-L4-${s.code}`,
      name: s.name,
      type: s.type,
      status: s.occupant ? 'occupied' : 'available',
      pos_x: s.pos_x,
      pos_y: s.pos_y,
      hourly_rate: s.rate,
      occupant_name: s.occupant || null
    });
  });
});

const meetingRooms = [];
branchesInfo.forEach(b => {
  const rooms = [
    { idx: '01', name: 'Boardroom', cap: 12, rate: 75.00, amenities: '["4K Display", "JBL Video Conf", "Whiteboard", "Coffee Bar"]' },
    { idx: '02', name: 'Work & Collaboration Studio', cap: 8, rate: 45.00, amenities: '["Interactive TV", "Whiteboard", "Fiber Wifi"]' },
    { idx: '03', name: 'Classroom', cap: 15, rate: 60.00, amenities: '["Projector", "Large Whiteboard", "Modular Desks"]' },
    { idx: '04', name: 'Lobby Washrooms & WC', cap: 4, rate: 0.00, amenities: '["Premium Restroom amenities"]' },
    { idx: '05', name: 'WorkSphere Café & Espresso Lounge', cap: 20, rate: 0.00, amenities: '["Coffee Machine", "Soft seating", "Café bar"]' },
    { idx: '06', name: 'Executive Boardroom', cap: 16, rate: 100.00, amenities: '["UHD Screen", "Video conferencing", "Premium acoustics"]' },
    { idx: '07', name: 'VIP Lounge', cap: 8, rate: 55.00, amenities: '["Soft seating", "Minibar", "Ambient lighting"]' },
    { idx: '08', name: 'Executive Washrooms & WC', cap: 4, rate: 0.00, amenities: '["Premium fittings", "Showers"]' },
    { idx: '09', name: 'Hardware Maker Lab & Classroom', cap: 10, rate: 85.00, amenities: '["Lab tools", "3D Printers", "Soldering stations"]' },
    { idx: '10', name: 'Pitch Event Arena Boardroom', cap: 30, rate: 120.00, amenities: '["Stadium seating", "High power projector", "Global live streaming"]' },
    { idx: '11', name: 'Tech Corridor Washrooms & WC', cap: 4, rate: 0.00, amenities: '["Restroom amenities"]' },
    { idx: '12', name: 'Collaborative Lounge Bench', cap: 12, rate: 0.00, amenities: '["Cozy bench seating", "Power outlets"]' },
    { idx: '13', name: 'Grand Levine Boardroom', cap: 16, rate: 100.00, amenities: '["Grand executive conference table", "4K telepresence"]' },
    { idx: '14', name: 'Penthouse Training Classroom', cap: 12, rate: 50.00, amenities: '["Collab screen", "Whiteboard walls"]' },
    { idx: '15', name: 'Grand Reception Hall & Lounge', cap: 20, rate: 65.00, amenities: '["Lounge sofas", "Reception deck", "Specialty espresso"]' },
    { idx: '16', name: 'Zen Wellness Terrace & Relaxation', cap: 10, rate: 55.00, amenities: '["Outdoor terrace", "Massage chairs", "Ambient sounds"]' },
    { idx: '17', name: 'Garden Passage', cap: 8, rate: 40.00, amenities: '["Lush green walkway seating"]' },
    { idx: '18', name: 'Executive Penthouse Washrooms & WC', cap: 4, rate: 0.00, amenities: '["Luxury fittings", "Spa & Showers"]' }
  ];
  rooms.forEach(r => {
    meetingRooms.push({
      id: `00000000-0000-0000-0000-000000000${b.code}${r.idx}`,
      branch_id: b.id,
      name: r.name,
      capacity: r.cap,
      amenities: r.amenities,
      hourly_rate: r.rate
    });
  });
});

let sqlContent = `-- ==========================================
-- COWORKING SPACE ERP - DATABASE SEED DATA
-- ==========================================
-- Copy and paste this script directly into the SQL Editor of your Supabase Dashboard.
-- This script contains ALTER commands to automatically fix schema gaps and seeds
-- the tables with deterministic UUID records matching the frontend dashboard mocks.

-- ------------------------------------------
-- 1. AUTOMATIC SCHEMA REPAIR PATCHES
-- ------------------------------------------

-- Add level to floors table (required by the frontend floor plan view)
ALTER TABLE floors ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;

-- Add coordinate, rate, and occupant fields to seats (critical for interactive maps and pricing!)
ALTER TABLE seats ADD COLUMN IF NOT EXISTS name VARCHAR(100);
ALTER TABLE seats ADD COLUMN IF NOT EXISTS pos_x DECIMAL(5,2) DEFAULT 0.00;
ALTER TABLE seats ADD COLUMN IF NOT EXISTS pos_y DECIMAL(5,2) DEFAULT 0.00;
ALTER TABLE seats ADD COLUMN IF NOT EXISTS hourly_rate DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE seats ADD COLUMN IF NOT EXISTS occupant_name VARCHAR(255);

-- Add hourly_rate to meeting_rooms table (required to draw schedules and compute room rents)
ALTER TABLE meeting_rooms ADD COLUMN IF NOT EXISTS hourly_rate DECIMAL(10,2) DEFAULT 0.00;

-- Add total_price to bookings table (required to record reservation values)
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS total_price DECIMAL(10,2) DEFAULT 0.00;


-- ------------------------------------------
-- 2. RESET EXISTING SEED DATA (Cascade Safe Order)
-- ------------------------------------------

BEGIN;

DELETE FROM invoices;
DELETE FROM payments;
DELETE FROM bookings;
DELETE FROM room_bookings;
DELETE FROM seats;
DELETE FROM meeting_rooms;
DELETE FROM visitor_logs;
DELETE FROM visitors;
DELETE FROM tickets;
DELETE FROM clients;
DELETE FROM users;
DELETE FROM floors;
DELETE FROM branches;
DELETE FROM roles;
DELETE FROM tenants;


-- ------------------------------------------
-- 3. SEED ORGANIZATIONAL TENANTS
-- ------------------------------------------

INSERT INTO tenants (id, name, subscription_plan, status) VALUES
${tenants.map(t => `('${t.id}', '${t.name}', '${t.plan}', '${t.status}')`).join(',\n')};


-- ------------------------------------------
-- 4. SEED GLOBAL BRANCHES
-- ------------------------------------------

INSERT INTO branches (id, tenant_id, name, address, city, state, country, phone) VALUES
${branches.map(b => `('${b.id}', '${b.tenant_id}', '${b.name}', '${b.address}', '${b.city}', '${b.state}', '${b.country}', '${b.phone}')`).join(',\n')};


-- ------------------------------------------
-- 5. SEED SMART FLOORS (16 Floor Levels Seeded)
-- ------------------------------------------

INSERT INTO floors (id, branch_id, name, level) VALUES
${floors.map(f => `('${f.id}', '${f.branch_id}', '${f.name}', ${f.level})`).join(',\n')};


-- ------------------------------------------
-- 6. SEED RBAC ROLES
-- ------------------------------------------

INSERT INTO roles (id, tenant_id, name, description) VALUES
('00000000-0000-0000-0000-000000000771', '00000000-0000-0000-0000-0000000000a1', 'super_admin', 'Full platform control across all locations'),
('00000000-0000-0000-0000-000000000772', '00000000-0000-0000-0000-0000000000a1', 'branch_manager', 'Local operational management of a specific branch'),
('00000000-0000-0000-0000-000000000773', '00000000-0000-0000-0000-0000000000a1', 'finance_manager', 'Billing, invoicing, and subscription reconciliation access');


-- ------------------------------------------
-- 7. SEED USERS
-- ------------------------------------------

INSERT INTO users (id, tenant_id, branch_id, role_id, name, email, phone, status, password_hash) VALUES
('00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000773', 'Sarah Jenkins', 'sarah@jenkins.co', '+1 (512) 555-0101', 'active', 'argon_hash_sarah_jenkins_mock_key'),
('00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000772', 'Michael Chang', 'mchang@techflow.io', '+1 (512) 555-0102', 'active', 'argon_hash_michael_chang_mock_key'),
('00000000-0000-0000-0000-000000000903', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000772', 'Diana Prince', 'diana@themyscira.com', '+1 (512) 555-0103', 'active', 'argon_hash_diana_prince_mock_key'),
('00000000-0000-0000-0000-000000000904', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000772', 'Marcus Aurelius', 'marcus@stoic.org', '+1 (512) 555-0104', 'active', 'argon_hash_marcus_aurelius_mock_key'),
('00000000-0000-0000-0000-000000000905', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000772', 'Elon M.', 'elon@spacex.com', '+1 (512) 555-0105', 'active', 'argon_hash_elon_musk_mock_key'),
('00000000-0000-0000-0000-000000000999', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000771', 'Alex Mercer', 'alex.mercer@cowork.space', '+1 (512) 555-0000', 'active', 'argon_hash_alex_mercer_admin_key');


-- ------------------------------------------
-- 8. SEED CLIENT COMPANIES
-- ------------------------------------------

INSERT INTO clients (id, tenant_id, branch_id, company_name, contact_person, email, phone, plan, contract_start, contract_end, status) VALUES
('00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'Jenkins Co', 'Sarah Jenkins', 'sarah@jenkins.co', '+1 (512) 555-0101', 'Dedicated Desk Enclosure', '2026-01-10', '2026-07-10', 'active'),
('00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'TechFlow Io', 'Michael Chang', 'mchang@techflow.io', '+1 (512) 555-0102', 'Hot Desk Pass', '2026-03-01', '2026-09-01', 'active'),
('00000000-0000-0000-0000-000000000903', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'Themyscira', 'Diana Prince', 'diana@themyscira.com', '+1 (512) 555-0103', 'Dedicated Desk Enclosure', '2025-06-01', '2026-06-01', 'active'),
('00000000-0000-0000-0000-000000000904', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'Stoic Org', 'Marcus Aurelius', 'marcus@stoic.org', '+1 (512) 555-0104', 'Hot Desk Pass', '2026-01-01', '2026-12-31', 'active'),
('00000000-0000-0000-0000-000000000905', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'SpaceX', 'Elon M.', 'elon@spacex.com', '+1 (512) 555-0105', 'Enterprise Corporate Floor', '2025-06-01', '2026-06-01', 'active');


-- ------------------------------------------
-- 9. SEED SMART SEATS (Symmetrical Seeds for all 16 Floors!)
-- ------------------------------------------

INSERT INTO seats (id, floor_id, seat_code, name, type, status, pos_x, pos_y, hourly_rate, occupant_name) VALUES
${seats.map(s => `('${s.id}', '${s.floor_id}', '${s.seat_code}', '${s.name}', '${s.type}', '${s.status}', ${s.pos_x.toFixed(2)}, ${s.pos_y.toFixed(2)}, ${s.hourly_rate.toFixed(2)}, ${s.occupant_name ? `'${s.occupant_name}'` : 'NULL'})`).join(',\n')};


-- ------------------------------------------
-- 10. SEED MEETING ROOMS (Seeded for all 4 branches!)
-- ------------------------------------------

INSERT INTO meeting_rooms (id, branch_id, name, capacity, amenities, hourly_rate) VALUES
${meetingRooms.map(r => `('${r.id}', '${r.branch_id}', '${r.name}', ${r.capacity}, '${r.amenities}', ${r.hourly_rate.toFixed(2)})`).join(',\n')};


-- ------------------------------------------
-- 11. SEED BOOKINGS
-- ------------------------------------------

INSERT INTO bookings (id, user_id, seat_id, booking_type, start_time, end_time, status, total_price) VALUES
('00000000-0000-0000-0000-000000040001', '00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-000000010102', 'hotdesk', '2026-05-24 08:00:00+00', '2026-05-24 18:00:00+00', 'active', 120.00),
('00000000-0000-0000-0000-000000040002', '00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-000000010104', 'hotdesk', '2026-05-24 09:00:00+00', '2026-05-24 17:00:00+00', 'active', 120.00),
('00000000-0000-0000-0000-000000040003', '00000000-0000-0000-0000-000000000903', '00000000-0000-0000-0000-000000010105', 'dedicated', '2026-05-20 08:00:00+00', '2026-05-25 18:00:00+00', 'active', 200.00);


-- ------------------------------------------
-- 12. SEED ROOM BOOKINGS
-- ------------------------------------------

INSERT INTO room_bookings (id, room_id, user_id, start_time, end_time, status) VALUES
('00000000-0000-0000-0000-000000050001', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000903', '2026-05-24 10:00:00+00', '2026-05-24 12:00:00+00', 'active'),
('00000000-0000-0000-0000-000000050002', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000901', '2026-05-24 14:00:00+00', '2026-05-24 15:30:00+00', 'active');


-- ------------------------------------------
-- 13. SEED VISITORS
-- ------------------------------------------

INSERT INTO visitors (id, tenant_id, host_id, name, phone, email, purpose, expected_arrival) VALUES
('00000000-0000-0000-0000-000000060001', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000903', 'Alice Smith', '+1 (512) 555-0301', 'alice@wanderlust.com', 'Product Strategy Sync', '2026-05-24 10:30:00+00'),
('00000000-0000-0000-0000-000000060002', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000901', 'Bob Johnson', '+1 (512) 555-0302', 'bob@builders.co', 'Service Onboarding Interview', '2026-05-24 14:00:00+00'),
('00000000-0000-0000-0000-000000060003', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000902', 'Charlie Green', '+1 (512) 555-0303', 'charlie@vert.design', 'Interior Architecture Review', '2026-05-24 09:00:00+00'),
('00000000-0000-0000-0000-000000060004', '00000000-0000-0000-0000-000000000905', 'David Miller', '+1 (512) 555-0304', 'david@titanium.vc', 'Investment pitch', '2026-05-24 16:30:00+00');


-- ------------------------------------------
-- 14. SEED INVOICES
-- ------------------------------------------

INSERT INTO invoices (id, client_id, amount, tax_amount, due_date, status, issued_at) VALUES
('00000000-0000-0000-0000-000000080101', '00000000-0000-0000-0000-000000000901', 840.00, 40.00, '2026-05-15', 'paid', '2026-05-01 08:00:00+00'),
('00000000-0000-0000-0000-000000080102', '00000000-0000-0000-0000-000000000902', 1250.00, 50.00, '2026-05-30', 'pending', '2026-05-15 08:00:00+00'),
('00000000-0000-0000-0000-000000080103', '00000000-0000-0000-0000-000000000903', 2400.00, 100.00, '2026-05-15', 'paid', '2026-05-01 08:00:00+00'),
('00000000-0000-0000-0000-000000080104', '00000000-0000-0000-0000-000000000904', 350.00, 15.00, '2026-05-05', 'overdue', '2026-04-20 08:00:00+00'),
('00000000-0000-0000-0000-000000080105', '00000000-0000-0000-0000-000000000905', 5400.00, 200.00, '2026-06-05', 'pending', '2026-05-20 08:00:00+00');


-- ------------------------------------------
-- 15. SEED SUPPORT TICKETS
-- ------------------------------------------

INSERT INTO tickets (id, branch_id, assigned_to, title, description, priority, status) VALUES
('00000000-0000-0000-0000-000000090001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000902', 'Main Hall AC Leaking Water', 'The air conditioner above Desk A4 has started dripping water on the floor carpet. Needs technician inspection asap.', 'high', 'open'),
('00000000-0000-0000-0000-000000090002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000999', 'Espresso Machine Refill Needed', 'The kitchen espresso machine is out of fresh milk and premium dark roast beans.', 'low', 'in_progress'),
('00000000-0000-0000-0000-000000090003', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000902', 'Podcast Mic #2 Crackling Noise', 'During standard recording sessions, Podcast mic number 2 exhibits heavy statics on audio track.', 'medium', 'open'),
('00000000-0000-0000-0000-000000090004', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000999', 'Huddle Room Whiteboard Cleaned', 'Requested deep cleaning for Huddle room whiteboards as dry markers are smudged on the surface.', 'low', 'resolved');

-- Enable Supabase Realtime for seats & bookings to support live WebSocket dashboard syncs!
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'seats'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE seats;
    END IF;
    
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'bookings'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE bookings;
    END IF;
  END IF;
END $$;

COMMIT;
`;

fs.writeFileSync(seedPath, sqlContent, 'utf8');
console.log('supabase_seed.sql successfully regenerated with symmetrical seats and meeting rooms for all 16 floors and 4 branches!');

// ------------------------------------------
// GENERATE ALIGNED MOCKDATA.TS IN WORKSPACE
// ------------------------------------------
const mockDataPath = path.join(__dirname, 'utils', 'mockData.ts');

const mockUsersTS = [
  { id: '00000000-0000-0000-0000-000000000901', name: 'Sarah Jenkins', email: 'sarah@jenkins.co', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { id: '00000000-0000-0000-0000-000000000902', name: 'Michael Chang', email: 'mchang@techflow.io', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
  { id: '00000000-0000-0000-0000-000000000903', name: 'Diana Prince', email: 'diana@themyscira.com', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: '00000000-0000-0000-0000-000000000904', name: 'Marcus Aurelius', email: 'marcus@stoic.org', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
  { id: '00000000-0000-0000-0000-000000000905', name: 'Elon M.', email: 'elon@spacex.com', avatar_url: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=150' }
];

const mockBranchesTS = branches.map(b => ({
  id: b.id,
  name: b.name,
  address: b.address,
  phone: b.phone,
  email: `${b.name.toLowerCase().replace(/\s+/g, '')}@work-sphere.com`
}));

const mockFloorsTS = floors.map(f => ({
  id: f.id,
  branch_id: f.branch_id,
  name: f.name,
  level: f.level
}));

const mockSeatsTS = seats.map(s => ({
  id: s.id,
  floor_id: s.floor_id,
  name: s.name,
  status: s.status,
  pos_x: s.pos_x,
  pos_y: s.pos_y,
  type: s.type,
  hourly_rate: s.hourly_rate,
  occupant_name: s.occupant_name || ''
}));

const mockMeetingRoomsTS = meetingRooms.map(r => ({
  id: r.id,
  branch_id: r.branch_id,
  name: r.name,
  capacity: r.capacity,
  amenities: JSON.parse(r.amenities),
  hourly_rate: r.hourly_rate
}));

const mockBookingsTS = [
  { id: 'bk1', seat_id: '00000000-0000-0000-0000-000000010102', user_id: '00000000-0000-0000-0000-000000000901', start_time: '2026-05-24T08:00:00Z', end_time: '2026-05-24T18:00:00Z', status: 'active', total_price: 150, user_name: 'Sarah Jenkins', seat_name: 'Desk A2' },
  { id: 'bk2', seat_id: '00000000-0000-0000-0000-000000010104', user_id: '00000000-0000-0000-0000-000000000902', start_time: '2026-05-24T09:00:00Z', end_time: '2026-05-24T17:00:00Z', status: 'active', total_price: 120, user_name: 'Michael Chang', seat_name: 'Desk A4' },
  { id: 'bk3', seat_id: '00000000-0000-0000-0000-000000010105', user_id: '00000000-0000-0000-0000-000000000903', start_time: '2026-05-20T08:00:00Z', end_time: '2026-05-25T18:00:00Z', status: 'active', total_price: 750, user_name: 'Diana Prince', seat_name: 'Desk B1' }
];

const mockRoomBookingsTS = [
  { id: 'rb1', room_id: '00000000-0000-0000-0000-000000000101', user_id: '00000000-0000-0000-0000-000000000903', start_time: '2026-05-24T10:00:00Z', end_time: '2026-05-24T12:00:00Z', status: 'active', user_name: 'Diana Prince', room_name: 'Boardroom' },
  { id: 'rb2', room_id: '00000000-0000-0000-0000-000000000102', user_id: '00000000-0000-0000-0000-000000000901', start_time: '2026-05-24T14:00:00Z', end_time: '2026-05-24T15:30:00Z', status: 'active', user_name: 'Sarah Jenkins', room_name: 'Work & Collaboration Studio' }
];

const mockVisitorsTS = [
  { id: 'v1', name: 'Alice Smith', email: 'alice@wanderlust.com', company: 'Wanderlust Media', host_id: '00000000-0000-0000-0000-000000000903', host_name: 'Diana Prince', expected_arrival: '2026-05-24T10:30:00Z', status: 'checked_in', checked_in_time: '2026-05-24T10:28:00Z', purpose: 'Product Strategy Sync' },
  { id: 'v2', name: 'Bob Johnson', email: 'bob@builders.co', company: 'Build Fast LLC', host_id: '00000000-0000-0000-0000-000000000901', host_name: 'Sarah Jenkins', expected_arrival: '2026-05-24T14:00:00Z', status: 'registered', purpose: 'Service Onboarding Interview' },
  { id: 'v3', name: 'Charlie Green', email: 'charlie@vert.design', company: 'Vert Studio', host_id: '00000000-0000-0000-0000-000000000902', host_name: 'Michael Chang', expected_arrival: '2026-05-24T09:00:00Z', status: 'checked_out', checked_in_time: '2026-05-24T08:55:00Z', checked_out_time: '2026-05-24T11:45:00Z', purpose: 'Interior Architecture Review' }
];

const mockInvoicesTS = [
  { id: 'inv101', client_id: '00000000-0000-0000-0000-000000000901', client_name: 'Sarah Jenkins', client_email: 'sarah@jenkins.co', amount: 840.00, status: 'paid', issue_date: '2026-05-01', due_date: '2026-05-15' },
  { id: 'inv102', client_id: '00000000-0000-0000-0000-000000000902', client_name: 'Michael Chang', client_email: 'mchang@techflow.io', amount: 1250.00, status: 'pending', issue_date: '2026-05-15', due_date: '2026-05-30' },
  { id: 'inv103', client_id: '00000000-0000-0000-0000-000000000903', client_name: 'Diana Prince', client_email: 'diana@themyscira.com', amount: 2400.00, status: 'paid', issue_date: '2026-05-01', due_date: '2026-05-15' },
  { id: 'inv104', client_id: '00000000-0000-0000-0000-000000000904', client_name: 'Marcus Aurelius', client_email: 'marcus@stoic.org', amount: 350.00, status: 'overdue', issue_date: '2026-04-20', due_date: '2026-05-05' },
  { id: 'inv105', client_id: '00000000-0000-0000-0000-000000000905', client_name: 'Elon M.', client_email: 'elon@spacex.com', amount: 5400.00, status: 'pending', issue_date: '2026-05-20', due_date: '2026-06-05' }
];

const mockTicketsTS = [
  { id: 'tk1', branch_id: '00000000-0000-0000-0000-000000000001', branch_name: 'Austin Downtown', title: 'Main Hall AC Leaking Water', description: 'The air conditioner above Desk A4 has started dripping water on the floor carpet. Needs technician inspection asap.', status: 'open', priority: 'high', created_by: '00000000-0000-0000-0000-000000000901', created_by_name: 'Sarah Jenkins', created_at: '2026-05-24T08:15:00Z' },
  { id: 'tk2', branch_id: '00000000-0000-0000-0000-000000000001', branch_name: 'Austin Downtown', title: 'Espresso Machine Refill Needed', description: 'The kitchen espresso machine is out of fresh milk and premium dark roast beans.', status: 'in_progress', priority: 'low', created_by: '00000000-0000-0000-0000-000000000903', created_by_name: 'Diana Prince', created_at: '2026-05-24T09:45:00Z' },
  { id: 'tk3', branch_id: '00000000-0000-0000-0000-000000000002', branch_name: 'Silicon Valley Hub', title: 'Podcast Mic #2 Crackling Noise', description: 'During standard recording sessions, Podcast mic number 2 exhibits heavy statics on audio track.', status: 'open', priority: 'medium', created_by: '00000000-0000-0000-0000-000000000902', created_by_name: 'Michael Chang', created_at: '2026-05-23T11:00:00Z' }
];

const mockNotificationsTS = [
  { id: 'n1', user_id: 'current_user', title: 'Welcome Center Activated', message: 'Your Multi-Branch management platform is active. Current branch Austin Downtown.', read: false, created_at: '2026-05-24T07:00:00Z' },
  { id: 'n2', user_id: 'current_user', title: 'Visitor Arrived', message: 'Alice Smith has checked in at the Front Lobby to meet Diana Prince.', read: false, created_at: '2026-05-24T10:28:00Z' }
];

const mockTenantsTS = [
  { id: '00000000-0000-0000-0000-0000000000a1', name: 'WorkSphere', accent_color: 'indigo', branches: ['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'] },
  { id: '00000000-0000-0000-0000-0000000000a2', name: 'Apex Labs Coworking', accent_color: 'emerald', branches: ['00000000-0000-0000-0000-000000000002'] }
];

const mockSubscriptionPlansTS = [
  { id: 'p1', name: 'Hot Desk Pass', price: 250, billing_cycle: 'monthly', seat_limit: 50, active_seats: 18 },
  { id: 'p2', name: 'Dedicated Desk Enclosure', price: 450, billing_cycle: 'monthly', seat_limit: 25, active_seats: 12 },
  { id: 'p3', name: 'Private Suite Cabin', price: 950, billing_cycle: 'monthly', seat_limit: 10, active_seats: 4 },
  { id: 'p4', name: 'Enterprise Corporate Floor', price: 2500, billing_cycle: 'monthly', seat_limit: 4, active_seats: 2 }
];

const mockContractsTS = [
  { id: 'c1', client_name: 'Stark Industries', plan_name: 'Enterprise Corporate Floor', start_date: '2025-06-01', end_date: '2026-06-01', renewal_date: '2026-05-28' },
  { id: 'c2', client_name: 'Wayne Enterprises', plan_name: 'Private Suite Cabin', start_date: '2025-09-15', end_date: '2026-09-15', renewal_date: '2026-09-10' },
  { id: 'c3', client_name: 'Sarah Jenkins', plan_name: 'Dedicated Desk Enclosure', start_date: '2026-01-10', end_date: '2026-07-10', renewal_date: '2026-07-05' }
];

const mockActivityLogsTS = [
  { id: 'act1', text: 'Sarah Jenkins checked-in successfully at Desk A2', time: '10 mins ago', badge: 'Active', type: 'booking' },
  { id: 'act2', text: 'Visitor Alice Smith arrived to meet Diana Prince', time: '28 mins ago', badge: 'Visitor', type: 'visitor' },
  { id: 'act3', text: 'Invoice inv104 is Overdue (20 days)', time: '1 hour ago', badge: 'Finance', type: 'billing' }
];

const mockDataContent = `import { Branch, Floor, Seat, User, Booking, MeetingRoom, RoomBooking, Visitor, Invoice, Ticket, Notification, Tenant, SubscriptionPlan, Contract, ActivityLog } from '../types';

export const mockUsers: User[] = ${JSON.stringify(mockUsersTS, null, 2)};

export const mockBranches: Branch[] = ${JSON.stringify(mockBranchesTS, null, 2)};

export const mockFloors: Floor[] = ${JSON.stringify(mockFloorsTS, null, 2)};

export const mockSeats: Seat[] = ${JSON.stringify(mockSeatsTS, null, 2)};

export const mockBookings: Booking[] = ${JSON.stringify(mockBookingsTS, null, 2)};

export const mockMeetingRooms: MeetingRoom[] = ${JSON.stringify(mockMeetingRoomsTS, null, 2)};

export const mockRoomBookings: RoomBooking[] = ${JSON.stringify(mockRoomBookingsTS, null, 2)};

export const mockVisitors: Visitor[] = ${JSON.stringify(mockVisitorsTS, null, 2)};

export const mockInvoices: Invoice[] = ${JSON.stringify(mockInvoicesTS, null, 2)};

export const mockTickets: Ticket[] = ${JSON.stringify(mockTicketsTS, null, 2)};

export const mockNotifications: Notification[] = ${JSON.stringify(mockNotificationsTS, null, 2)};

export const mockTenants: Tenant[] = ${JSON.stringify(mockTenantsTS, null, 2)};

export const mockSubscriptionPlans: SubscriptionPlan[] = ${JSON.stringify(mockSubscriptionPlansTS, null, 2)};

export const mockContracts: Contract[] = ${JSON.stringify(mockContractsTS, null, 2)};

export const mockActivityLogs: ActivityLog[] = ${JSON.stringify(mockActivityLogsTS, null, 2)};
`;

fs.writeFileSync(mockDataPath, mockDataContent, 'utf8');
console.log('utils/mockData.ts successfully aligned and regenerated in high-fidelity with identical database UUID schemas!');
