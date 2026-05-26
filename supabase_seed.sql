-- ==========================================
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
('00000000-0000-0000-0000-0000000000a1', 'WorkSphere', 'enterprise', 'active'),
('00000000-0000-0000-0000-0000000000a2', 'Apex Labs Coworking', 'business', 'active');


-- ------------------------------------------
-- 4. SEED GLOBAL BRANCHES
-- ------------------------------------------

INSERT INTO branches (id, tenant_id, name, address, city, state, country, phone) VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', 'Austin Downtown', '701 Brazos St, Austin, TX 78701', 'Austin', 'TX', 'USA', '+1 (512) 555-0199'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000a2', 'Silicon Valley Hub', '440 N Bernardo Ave, Mountain View, CA 94043', 'Mountain View', 'CA', 'USA', '+1 (650) 555-0144'),
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000a1', 'New York Flatiron', '156 5th Ave, New York, NY 10010', 'New York', 'NY', 'USA', '+1 (212) 555-0177'),
('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000a1', 'Hyderabad HiTech City', 'Plot 12, HiTech City, Hyderabad, TS 500081', 'Hyderabad', 'TS', 'India', '+91 40 5550 1888');


-- ------------------------------------------
-- 5. SEED SMART FLOORS (16 Floor Levels Seeded)
-- ------------------------------------------

INSERT INTO floors (id, branch_id, name, level) VALUES
('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'Austin Ground Lobby', 1),
('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'Austin Premium Suites', 2),
('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'Austin Tech Hacking Lab', 3),
('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'Austin Penthouse Executive', 4),
('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000002', 'SV Ground Lobby', 1),
('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000002', 'SV Premium Suites', 2),
('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000002', 'SV Tech Hacking Lab', 3),
('00000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000002', 'SV Penthouse Executive', 4),
('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000003', 'Flatiron Ground Lobby', 1),
('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000003', 'Flatiron Premium Suites', 2),
('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000003', 'Flatiron Tech Hacking Lab', 3),
('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000003', 'Flatiron Penthouse Executive', 4),
('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000004', 'Hyderabad Ground Lobby', 1),
('00000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000004', 'Hyderabad Premium Suites', 2),
('00000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000004', 'Hyderabad Tech Hacking Lab', 3),
('00000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000004', 'Hyderabad Penthouse Executive', 4);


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
('00000000-0000-0000-0000-000000010101', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-01', 'Desk A1', 'hotdesk', 'available', 44.10, 17.30, 15.00, NULL),
('00000000-0000-0000-0000-000000010102', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-02', 'Desk A2', 'hotdesk', 'occupied', 51.70, 17.30, 15.00, 'Sarah Jenkins'),
('00000000-0000-0000-0000-000000010103', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-03', 'Desk A3', 'hotdesk', 'available', 44.10, 38.50, 15.00, NULL),
('00000000-0000-0000-0000-000000010104', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-04', 'Desk A4', 'hotdesk', 'occupied', 51.70, 38.50, 15.00, 'Michael Chang'),
('00000000-0000-0000-0000-000000010105', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-05', 'Desk B1', 'dedicated', 'occupied', 40.50, 83.60, 25.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000010106', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-06', 'Desk B2', 'dedicated', 'available', 51.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000010107', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-07', 'Lounge Node', 'dedicated', 'available', 64.10, 83.60, 20.00, NULL),
('00000000-0000-0000-0000-000000010108', '00000000-0000-0000-0000-000000000101', 'Austin-L1-OS-08', 'Premium Office', 'premium_suite', 'occupied', 12.00, 30.50, 120.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000010201', '00000000-0000-0000-0000-000000000102', 'Austin-L2-S201', 'Suite 201', 'premium_suite', 'occupied', 15.00, 25.00, 80.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000010202', '00000000-0000-0000-0000-000000000102', 'Austin-L2-S202', 'Suite 202', 'premium_suite', 'available', 40.00, 25.00, 80.00, NULL),
('00000000-0000-0000-0000-000000010203', '00000000-0000-0000-0000-000000000102', 'Austin-L2-S203', 'Suite 203', 'premium_suite', 'occupied', 65.00, 25.00, 85.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000010204', '00000000-0000-0000-0000-000000000102', 'Austin-L2-S204', 'Suite 204 (Classroom)', 'premium_suite', 'available', 85.00, 25.00, 90.00, NULL),
('00000000-0000-0000-0000-000000010205', '00000000-0000-0000-0000-000000000102', 'Austin-L2-C1', 'Desk C1', 'hotdesk', 'available', 25.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000010206', '00000000-0000-0000-0000-000000000102', 'Austin-L2-C2', 'Desk C2', 'dedicated', 'occupied', 50.00, 70.00, 30.00, 'Marcus Aurelius'),
('00000000-0000-0000-0000-000000010207', '00000000-0000-0000-0000-000000000102', 'Austin-L2-C3', 'Desk C3', 'dedicated', 'available', 75.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000010301', '00000000-0000-0000-0000-000000000103', 'Austin-L3-SV-A1', 'Desk A1', 'hotdesk', 'occupied', 18.00, 25.00, 18.00, 'Alex Rivera'),
('00000000-0000-0000-0000-000000010302', '00000000-0000-0000-0000-000000000103', 'Austin-L3-SV-A2', 'Desk A2', 'hotdesk', 'available', 38.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010303', '00000000-0000-0000-0000-000000000103', 'Austin-L3-SV-A3', 'Desk A3', 'dedicated', 'occupied', 58.00, 25.00, 18.00, 'Jessica Alba'),
('00000000-0000-0000-0000-000000010304', '00000000-0000-0000-0000-000000000103', 'Austin-L3-SV-A4', 'Desk A4', 'dedicated', 'available', 78.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010305', '00000000-0000-0000-0000-000000000103', 'Austin-L3-S305', 'Bay Studio A', 'premium_suite', 'occupied', 25.00, 65.00, 75.00, 'Y-Combinator Inc.'),
('00000000-0000-0000-0000-000000010306', '00000000-0000-0000-0000-000000000103', 'Austin-L3-S306', 'Bay Studio B', 'premium_suite', 'available', 65.00, 65.00, 75.00, NULL),
('00000000-0000-0000-0000-000000010401', '00000000-0000-0000-0000-000000000104', 'Austin-L4-OS-01', 'Desk A1', 'hotdesk', 'available', 42.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010402', '00000000-0000-0000-0000-000000000104', 'Austin-L4-OS-02', 'Desk A2', 'hotdesk', 'available', 47.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010403', '00000000-0000-0000-0000-000000000104', 'Austin-L4-OS-03', 'Desk A3', 'hotdesk', 'available', 52.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010404', '00000000-0000-0000-0000-000000000104', 'Austin-L4-OS-04', 'Desk A4', 'hotdesk', 'available', 57.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000010405', '00000000-0000-0000-0000-000000000104', 'Austin-L4-DeskA', 'Desk A', 'dedicated', 'available', 71.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000010406', '00000000-0000-0000-0000-000000000104', 'Austin-L4-DeskB', 'Desk B', 'dedicated', 'available', 78.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000010407', '00000000-0000-0000-0000-000000000104', 'Austin-L4-PO-1', 'Premium Office 1', 'premium_suite', 'available', 49.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000010408', '00000000-0000-0000-0000-000000000104', 'Austin-L4-PO-2', 'Premium Focus Office 2', 'premium_suite', 'available', 60.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000020101', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-01', 'Desk A1', 'hotdesk', 'available', 44.10, 17.30, 15.00, NULL),
('00000000-0000-0000-0000-000000020102', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-02', 'Desk A2', 'hotdesk', 'occupied', 51.70, 17.30, 15.00, 'Sarah Jenkins'),
('00000000-0000-0000-0000-000000020103', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-03', 'Desk A3', 'hotdesk', 'available', 44.10, 38.50, 15.00, NULL),
('00000000-0000-0000-0000-000000020104', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-04', 'Desk A4', 'hotdesk', 'occupied', 51.70, 38.50, 15.00, 'Michael Chang'),
('00000000-0000-0000-0000-000000020105', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-05', 'Desk B1', 'dedicated', 'occupied', 40.50, 83.60, 25.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000020106', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-06', 'Desk B2', 'dedicated', 'available', 51.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000020107', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-07', 'Lounge Node', 'dedicated', 'available', 64.10, 83.60, 20.00, NULL),
('00000000-0000-0000-0000-000000020108', '00000000-0000-0000-0000-000000000201', 'SV-L1-OS-08', 'Premium Office', 'premium_suite', 'occupied', 12.00, 30.50, 120.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000020201', '00000000-0000-0000-0000-000000000202', 'SV-L2-S201', 'Suite 201', 'premium_suite', 'occupied', 15.00, 25.00, 80.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000020202', '00000000-0000-0000-0000-000000000202', 'SV-L2-S202', 'Suite 202', 'premium_suite', 'available', 40.00, 25.00, 80.00, NULL),
('00000000-0000-0000-0000-000000020203', '00000000-0000-0000-0000-000000000202', 'SV-L2-S203', 'Suite 203', 'premium_suite', 'occupied', 65.00, 25.00, 85.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000020204', '00000000-0000-0000-0000-000000000202', 'SV-L2-S204', 'Suite 204 (Classroom)', 'premium_suite', 'available', 85.00, 25.00, 90.00, NULL),
('00000000-0000-0000-0000-000000020205', '00000000-0000-0000-0000-000000000202', 'SV-L2-C1', 'Desk C1', 'hotdesk', 'available', 25.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000020206', '00000000-0000-0000-0000-000000000202', 'SV-L2-C2', 'Desk C2', 'dedicated', 'occupied', 50.00, 70.00, 30.00, 'Marcus Aurelius'),
('00000000-0000-0000-0000-000000020207', '00000000-0000-0000-0000-000000000202', 'SV-L2-C3', 'Desk C3', 'dedicated', 'available', 75.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000020301', '00000000-0000-0000-0000-000000000203', 'SV-L3-SV-A1', 'Desk A1', 'hotdesk', 'occupied', 18.00, 25.00, 18.00, 'Alex Rivera'),
('00000000-0000-0000-0000-000000020302', '00000000-0000-0000-0000-000000000203', 'SV-L3-SV-A2', 'Desk A2', 'hotdesk', 'available', 38.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020303', '00000000-0000-0000-0000-000000000203', 'SV-L3-SV-A3', 'Desk A3', 'dedicated', 'occupied', 58.00, 25.00, 18.00, 'Jessica Alba'),
('00000000-0000-0000-0000-000000020304', '00000000-0000-0000-0000-000000000203', 'SV-L3-SV-A4', 'Desk A4', 'dedicated', 'available', 78.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020305', '00000000-0000-0000-0000-000000000203', 'SV-L3-S305', 'Bay Studio A', 'premium_suite', 'occupied', 25.00, 65.00, 75.00, 'Y-Combinator Inc.'),
('00000000-0000-0000-0000-000000020306', '00000000-0000-0000-0000-000000000203', 'SV-L3-S306', 'Bay Studio B', 'premium_suite', 'available', 65.00, 65.00, 75.00, NULL),
('00000000-0000-0000-0000-000000020401', '00000000-0000-0000-0000-000000000204', 'SV-L4-OS-01', 'Desk A1', 'hotdesk', 'available', 42.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020402', '00000000-0000-0000-0000-000000000204', 'SV-L4-OS-02', 'Desk A2', 'hotdesk', 'available', 47.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020403', '00000000-0000-0000-0000-000000000204', 'SV-L4-OS-03', 'Desk A3', 'hotdesk', 'available', 52.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020404', '00000000-0000-0000-0000-000000000204', 'SV-L4-OS-04', 'Desk A4', 'hotdesk', 'available', 57.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000020405', '00000000-0000-0000-0000-000000000204', 'SV-L4-DeskA', 'Desk A', 'dedicated', 'available', 71.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000020406', '00000000-0000-0000-0000-000000000204', 'SV-L4-DeskB', 'Desk B', 'dedicated', 'available', 78.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000020407', '00000000-0000-0000-0000-000000000204', 'SV-L4-PO-1', 'Premium Office 1', 'premium_suite', 'available', 49.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000020408', '00000000-0000-0000-0000-000000000204', 'SV-L4-PO-2', 'Premium Focus Office 2', 'premium_suite', 'available', 60.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000030101', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-01', 'Desk A1', 'hotdesk', 'available', 44.10, 17.30, 15.00, NULL),
('00000000-0000-0000-0000-000000030102', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-02', 'Desk A2', 'hotdesk', 'occupied', 51.70, 17.30, 15.00, 'Sarah Jenkins'),
('00000000-0000-0000-0000-000000030103', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-03', 'Desk A3', 'hotdesk', 'available', 44.10, 38.50, 15.00, NULL),
('00000000-0000-0000-0000-000000030104', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-04', 'Desk A4', 'hotdesk', 'occupied', 51.70, 38.50, 15.00, 'Michael Chang'),
('00000000-0000-0000-0000-000000030105', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-05', 'Desk B1', 'dedicated', 'occupied', 40.50, 83.60, 25.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000030106', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-06', 'Desk B2', 'dedicated', 'available', 51.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000030107', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-07', 'Lounge Node', 'dedicated', 'available', 64.10, 83.60, 20.00, NULL),
('00000000-0000-0000-0000-000000030108', '00000000-0000-0000-0000-000000000301', 'Flatiron-L1-OS-08', 'Premium Office', 'premium_suite', 'occupied', 12.00, 30.50, 120.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000030201', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-S201', 'Suite 201', 'premium_suite', 'occupied', 15.00, 25.00, 80.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000030202', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-S202', 'Suite 202', 'premium_suite', 'available', 40.00, 25.00, 80.00, NULL),
('00000000-0000-0000-0000-000000030203', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-S203', 'Suite 203', 'premium_suite', 'occupied', 65.00, 25.00, 85.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000030204', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-S204', 'Suite 204 (Classroom)', 'premium_suite', 'available', 85.00, 25.00, 90.00, NULL),
('00000000-0000-0000-0000-000000030205', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-C1', 'Desk C1', 'hotdesk', 'available', 25.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000030206', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-C2', 'Desk C2', 'dedicated', 'occupied', 50.00, 70.00, 30.00, 'Marcus Aurelius'),
('00000000-0000-0000-0000-000000030207', '00000000-0000-0000-0000-000000000302', 'Flatiron-L2-C3', 'Desk C3', 'dedicated', 'available', 75.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000030301', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-SV-A1', 'Desk A1', 'hotdesk', 'occupied', 18.00, 25.00, 18.00, 'Alex Rivera'),
('00000000-0000-0000-0000-000000030302', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-SV-A2', 'Desk A2', 'hotdesk', 'available', 38.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030303', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-SV-A3', 'Desk A3', 'dedicated', 'occupied', 58.00, 25.00, 18.00, 'Jessica Alba'),
('00000000-0000-0000-0000-000000030304', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-SV-A4', 'Desk A4', 'dedicated', 'available', 78.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030305', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-S305', 'Bay Studio A', 'premium_suite', 'occupied', 25.00, 65.00, 75.00, 'Y-Combinator Inc.'),
('00000000-0000-0000-0000-000000030306', '00000000-0000-0000-0000-000000000303', 'Flatiron-L3-S306', 'Bay Studio B', 'premium_suite', 'available', 65.00, 65.00, 75.00, NULL),
('00000000-0000-0000-0000-000000030401', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-OS-01', 'Desk A1', 'hotdesk', 'available', 42.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030402', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-OS-02', 'Desk A2', 'hotdesk', 'available', 47.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030403', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-OS-03', 'Desk A3', 'hotdesk', 'available', 52.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030404', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-OS-04', 'Desk A4', 'hotdesk', 'available', 57.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000030405', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-DeskA', 'Desk A', 'dedicated', 'available', 71.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000030406', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-DeskB', 'Desk B', 'dedicated', 'available', 78.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000030407', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-PO-1', 'Premium Office 1', 'premium_suite', 'available', 49.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000030408', '00000000-0000-0000-0000-000000000304', 'Flatiron-L4-PO-2', 'Premium Focus Office 2', 'premium_suite', 'available', 60.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000040101', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-01', 'Desk A1', 'hotdesk', 'available', 44.10, 17.30, 15.00, NULL),
('00000000-0000-0000-0000-000000040102', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-02', 'Desk A2', 'hotdesk', 'occupied', 51.70, 17.30, 15.00, 'Sarah Jenkins'),
('00000000-0000-0000-0000-000000040103', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-03', 'Desk A3', 'hotdesk', 'available', 44.10, 38.50, 15.00, NULL),
('00000000-0000-0000-0000-000000040104', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-04', 'Desk A4', 'hotdesk', 'occupied', 51.70, 38.50, 15.00, 'Michael Chang'),
('00000000-0000-0000-0000-000000040105', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-05', 'Desk B1', 'dedicated', 'occupied', 40.50, 83.60, 25.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000040106', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-06', 'Desk B2', 'dedicated', 'available', 51.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000040107', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-07', 'Lounge Node', 'dedicated', 'available', 64.10, 83.60, 20.00, NULL),
('00000000-0000-0000-0000-000000040108', '00000000-0000-0000-0000-000000000401', 'Hyderabad-L1-OS-08', 'Premium Office', 'premium_suite', 'occupied', 12.00, 30.50, 120.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000040201', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-S201', 'Suite 201', 'premium_suite', 'occupied', 15.00, 25.00, 80.00, 'Diana Prince'),
('00000000-0000-0000-0000-000000040202', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-S202', 'Suite 202', 'premium_suite', 'available', 40.00, 25.00, 80.00, NULL),
('00000000-0000-0000-0000-000000040203', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-S203', 'Suite 203', 'premium_suite', 'occupied', 65.00, 25.00, 85.00, 'Stark Industries'),
('00000000-0000-0000-0000-000000040204', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-S204', 'Suite 204 (Classroom)', 'premium_suite', 'available', 85.00, 25.00, 90.00, NULL),
('00000000-0000-0000-0000-000000040205', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-C1', 'Desk C1', 'hotdesk', 'available', 25.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000040206', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-C2', 'Desk C2', 'dedicated', 'occupied', 50.00, 70.00, 30.00, 'Marcus Aurelius'),
('00000000-0000-0000-0000-000000040207', '00000000-0000-0000-0000-000000000402', 'Hyderabad-L2-C3', 'Desk C3', 'dedicated', 'available', 75.00, 70.00, 30.00, NULL),
('00000000-0000-0000-0000-000000040301', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-SV-A1', 'Desk A1', 'hotdesk', 'occupied', 18.00, 25.00, 18.00, 'Alex Rivera'),
('00000000-0000-0000-0000-000000040302', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-SV-A2', 'Desk A2', 'hotdesk', 'available', 38.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040303', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-SV-A3', 'Desk A3', 'dedicated', 'occupied', 58.00, 25.00, 18.00, 'Jessica Alba'),
('00000000-0000-0000-0000-000000040304', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-SV-A4', 'Desk A4', 'dedicated', 'available', 78.00, 25.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040305', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-S305', 'Bay Studio A', 'premium_suite', 'occupied', 25.00, 65.00, 75.00, 'Y-Combinator Inc.'),
('00000000-0000-0000-0000-000000040306', '00000000-0000-0000-0000-000000000403', 'Hyderabad-L3-S306', 'Bay Studio B', 'premium_suite', 'available', 65.00, 65.00, 75.00, NULL),
('00000000-0000-0000-0000-000000040401', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-OS-01', 'Desk A1', 'hotdesk', 'available', 42.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040402', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-OS-02', 'Desk A2', 'hotdesk', 'available', 47.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040403', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-OS-03', 'Desk A3', 'hotdesk', 'available', 52.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040404', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-OS-04', 'Desk A4', 'hotdesk', 'available', 57.50, 75.00, 18.00, NULL),
('00000000-0000-0000-0000-000000040405', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-DeskA', 'Desk A', 'dedicated', 'available', 71.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000040406', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-DeskB', 'Desk B', 'dedicated', 'available', 78.50, 83.60, 25.00, NULL),
('00000000-0000-0000-0000-000000040407', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-PO-1', 'Premium Office 1', 'premium_suite', 'available', 49.00, 5.00, 90.00, NULL),
('00000000-0000-0000-0000-000000040408', '00000000-0000-0000-0000-000000000404', 'Hyderabad-L4-PO-2', 'Premium Focus Office 2', 'premium_suite', 'available', 60.00, 5.00, 90.00, NULL);


-- ------------------------------------------
-- 10. SEED MEETING ROOMS (Seeded for all 4 branches!)
-- ------------------------------------------

INSERT INTO meeting_rooms (id, branch_id, name, capacity, amenities, hourly_rate) VALUES
('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'Boardroom', 12, '["4K Display", "JBL Video Conf", "Whiteboard", "Coffee Bar"]', 75.00),
('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'Work & Collaboration Studio', 8, '["Interactive TV", "Whiteboard", "Fiber Wifi"]', 45.00),
('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'Classroom', 15, '["Projector", "Large Whiteboard", "Modular Desks"]', 60.00),
('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'Lobby Washrooms & WC', 4, '["Premium Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000001', 'WorkSphere Café & Espresso Lounge', 20, '["Coffee Machine", "Soft seating", "Café bar"]', 0.00),
('00000000-0000-0000-0000-000000000106', '00000000-0000-0000-0000-000000000001', 'Executive Boardroom', 16, '["UHD Screen", "Video conferencing", "Premium acoustics"]', 100.00),
('00000000-0000-0000-0000-000000000107', '00000000-0000-0000-0000-000000000001', 'VIP Lounge', 8, '["Soft seating", "Minibar", "Ambient lighting"]', 55.00),
('00000000-0000-0000-0000-000000000108', '00000000-0000-0000-0000-000000000001', 'Executive Washrooms & WC', 4, '["Premium fittings", "Showers"]', 0.00),
('00000000-0000-0000-0000-000000000109', '00000000-0000-0000-0000-000000000001', 'Hardware Maker Lab & Classroom', 10, '["Lab tools", "3D Printers", "Soldering stations"]', 85.00),
('00000000-0000-0000-0000-000000000110', '00000000-0000-0000-0000-000000000001', 'Pitch Event Arena Boardroom', 30, '["Stadium seating", "High power projector", "Global live streaming"]', 120.00),
('00000000-0000-0000-0000-000000000111', '00000000-0000-0000-0000-000000000001', 'Tech Corridor Washrooms & WC', 4, '["Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000112', '00000000-0000-0000-0000-000000000001', 'Collaborative Lounge Bench', 12, '["Cozy bench seating", "Power outlets"]', 0.00),
('00000000-0000-0000-0000-000000000113', '00000000-0000-0000-0000-000000000001', 'Grand Levine Boardroom', 16, '["Grand executive conference table", "4K telepresence"]', 100.00),
('00000000-0000-0000-0000-000000000114', '00000000-0000-0000-0000-000000000001', 'Penthouse Training Classroom', 12, '["Collab screen", "Whiteboard walls"]', 50.00),
('00000000-0000-0000-0000-000000000115', '00000000-0000-0000-0000-000000000001', 'Grand Reception Hall & Lounge', 20, '["Lounge sofas", "Reception deck", "Specialty espresso"]', 65.00),
('00000000-0000-0000-0000-000000000116', '00000000-0000-0000-0000-000000000001', 'Zen Wellness Terrace & Relaxation', 10, '["Outdoor terrace", "Massage chairs", "Ambient sounds"]', 55.00),
('00000000-0000-0000-0000-000000000117', '00000000-0000-0000-0000-000000000001', 'Garden Passage', 8, '["Lush green walkway seating"]', 40.00),
('00000000-0000-0000-0000-000000000118', '00000000-0000-0000-0000-000000000001', 'Executive Penthouse Washrooms & WC', 4, '["Luxury fittings", "Spa & Showers"]', 0.00),
('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000002', 'Boardroom', 12, '["4K Display", "JBL Video Conf", "Whiteboard", "Coffee Bar"]', 75.00),
('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000002', 'Work & Collaboration Studio', 8, '["Interactive TV", "Whiteboard", "Fiber Wifi"]', 45.00),
('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000002', 'Classroom', 15, '["Projector", "Large Whiteboard", "Modular Desks"]', 60.00),
('00000000-0000-0000-0000-000000000204', '00000000-0000-0000-0000-000000000002', 'Lobby Washrooms & WC', 4, '["Premium Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000205', '00000000-0000-0000-0000-000000000002', 'WorkSphere Café & Espresso Lounge', 20, '["Coffee Machine", "Soft seating", "Café bar"]', 0.00),
('00000000-0000-0000-0000-000000000206', '00000000-0000-0000-0000-000000000002', 'Executive Boardroom', 16, '["UHD Screen", "Video conferencing", "Premium acoustics"]', 100.00),
('00000000-0000-0000-0000-000000000207', '00000000-0000-0000-0000-000000000002', 'VIP Lounge', 8, '["Soft seating", "Minibar", "Ambient lighting"]', 55.00),
('00000000-0000-0000-0000-000000000208', '00000000-0000-0000-0000-000000000002', 'Executive Washrooms & WC', 4, '["Premium fittings", "Showers"]', 0.00),
('00000000-0000-0000-0000-000000000209', '00000000-0000-0000-0000-000000000002', 'Hardware Maker Lab & Classroom', 10, '["Lab tools", "3D Printers", "Soldering stations"]', 85.00),
('00000000-0000-0000-0000-000000000210', '00000000-0000-0000-0000-000000000002', 'Pitch Event Arena Boardroom', 30, '["Stadium seating", "High power projector", "Global live streaming"]', 120.00),
('00000000-0000-0000-0000-000000000211', '00000000-0000-0000-0000-000000000002', 'Tech Corridor Washrooms & WC', 4, '["Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000212', '00000000-0000-0000-0000-000000000002', 'Collaborative Lounge Bench', 12, '["Cozy bench seating", "Power outlets"]', 0.00),
('00000000-0000-0000-0000-000000000213', '00000000-0000-0000-0000-000000000002', 'Grand Levine Boardroom', 16, '["Grand executive conference table", "4K telepresence"]', 100.00),
('00000000-0000-0000-0000-000000000214', '00000000-0000-0000-0000-000000000002', 'Penthouse Training Classroom', 12, '["Collab screen", "Whiteboard walls"]', 50.00),
('00000000-0000-0000-0000-000000000215', '00000000-0000-0000-0000-000000000002', 'Grand Reception Hall & Lounge', 20, '["Lounge sofas", "Reception deck", "Specialty espresso"]', 65.00),
('00000000-0000-0000-0000-000000000216', '00000000-0000-0000-0000-000000000002', 'Zen Wellness Terrace & Relaxation', 10, '["Outdoor terrace", "Massage chairs", "Ambient sounds"]', 55.00),
('00000000-0000-0000-0000-000000000217', '00000000-0000-0000-0000-000000000002', 'Garden Passage', 8, '["Lush green walkway seating"]', 40.00),
('00000000-0000-0000-0000-000000000218', '00000000-0000-0000-0000-000000000002', 'Executive Penthouse Washrooms & WC', 4, '["Luxury fittings", "Spa & Showers"]', 0.00),
('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000003', 'Boardroom', 12, '["4K Display", "JBL Video Conf", "Whiteboard", "Coffee Bar"]', 75.00),
('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000003', 'Work & Collaboration Studio', 8, '["Interactive TV", "Whiteboard", "Fiber Wifi"]', 45.00),
('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000003', 'Classroom', 15, '["Projector", "Large Whiteboard", "Modular Desks"]', 60.00),
('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000003', 'Lobby Washrooms & WC', 4, '["Premium Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000305', '00000000-0000-0000-0000-000000000003', 'WorkSphere Café & Espresso Lounge', 20, '["Coffee Machine", "Soft seating", "Café bar"]', 0.00),
('00000000-0000-0000-0000-000000000306', '00000000-0000-0000-0000-000000000003', 'Executive Boardroom', 16, '["UHD Screen", "Video conferencing", "Premium acoustics"]', 100.00),
('00000000-0000-0000-0000-000000000307', '00000000-0000-0000-0000-000000000003', 'VIP Lounge', 8, '["Soft seating", "Minibar", "Ambient lighting"]', 55.00),
('00000000-0000-0000-0000-000000000308', '00000000-0000-0000-0000-000000000003', 'Executive Washrooms & WC', 4, '["Premium fittings", "Showers"]', 0.00),
('00000000-0000-0000-0000-000000000309', '00000000-0000-0000-0000-000000000003', 'Hardware Maker Lab & Classroom', 10, '["Lab tools", "3D Printers", "Soldering stations"]', 85.00),
('00000000-0000-0000-0000-000000000310', '00000000-0000-0000-0000-000000000003', 'Pitch Event Arena Boardroom', 30, '["Stadium seating", "High power projector", "Global live streaming"]', 120.00),
('00000000-0000-0000-0000-000000000311', '00000000-0000-0000-0000-000000000003', 'Tech Corridor Washrooms & WC', 4, '["Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000312', '00000000-0000-0000-0000-000000000003', 'Collaborative Lounge Bench', 12, '["Cozy bench seating", "Power outlets"]', 0.00),
('00000000-0000-0000-0000-000000000313', '00000000-0000-0000-0000-000000000003', 'Grand Levine Boardroom', 16, '["Grand executive conference table", "4K telepresence"]', 100.00),
('00000000-0000-0000-0000-000000000314', '00000000-0000-0000-0000-000000000003', 'Penthouse Training Classroom', 12, '["Collab screen", "Whiteboard walls"]', 50.00),
('00000000-0000-0000-0000-000000000315', '00000000-0000-0000-0000-000000000003', 'Grand Reception Hall & Lounge', 20, '["Lounge sofas", "Reception deck", "Specialty espresso"]', 65.00),
('00000000-0000-0000-0000-000000000316', '00000000-0000-0000-0000-000000000003', 'Zen Wellness Terrace & Relaxation', 10, '["Outdoor terrace", "Massage chairs", "Ambient sounds"]', 55.00),
('00000000-0000-0000-0000-000000000317', '00000000-0000-0000-0000-000000000003', 'Garden Passage', 8, '["Lush green walkway seating"]', 40.00),
('00000000-0000-0000-0000-000000000318', '00000000-0000-0000-0000-000000000003', 'Executive Penthouse Washrooms & WC', 4, '["Luxury fittings", "Spa & Showers"]', 0.00),
('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000004', 'Boardroom', 12, '["4K Display", "JBL Video Conf", "Whiteboard", "Coffee Bar"]', 75.00),
('00000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000004', 'Work & Collaboration Studio', 8, '["Interactive TV", "Whiteboard", "Fiber Wifi"]', 45.00),
('00000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000004', 'Classroom', 15, '["Projector", "Large Whiteboard", "Modular Desks"]', 60.00),
('00000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000004', 'Lobby Washrooms & WC', 4, '["Premium Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000405', '00000000-0000-0000-0000-000000000004', 'WorkSphere Café & Espresso Lounge', 20, '["Coffee Machine", "Soft seating", "Café bar"]', 0.00),
('00000000-0000-0000-0000-000000000406', '00000000-0000-0000-0000-000000000004', 'Executive Boardroom', 16, '["UHD Screen", "Video conferencing", "Premium acoustics"]', 100.00),
('00000000-0000-0000-0000-000000000407', '00000000-0000-0000-0000-000000000004', 'VIP Lounge', 8, '["Soft seating", "Minibar", "Ambient lighting"]', 55.00),
('00000000-0000-0000-0000-000000000408', '00000000-0000-0000-0000-000000000004', 'Executive Washrooms & WC', 4, '["Premium fittings", "Showers"]', 0.00),
('00000000-0000-0000-0000-000000000409', '00000000-0000-0000-0000-000000000004', 'Hardware Maker Lab & Classroom', 10, '["Lab tools", "3D Printers", "Soldering stations"]', 85.00),
('00000000-0000-0000-0000-000000000410', '00000000-0000-0000-0000-000000000004', 'Pitch Event Arena Boardroom', 30, '["Stadium seating", "High power projector", "Global live streaming"]', 120.00),
('00000000-0000-0000-0000-000000000411', '00000000-0000-0000-0000-000000000004', 'Tech Corridor Washrooms & WC', 4, '["Restroom amenities"]', 0.00),
('00000000-0000-0000-0000-000000000412', '00000000-0000-0000-0000-000000000004', 'Collaborative Lounge Bench', 12, '["Cozy bench seating", "Power outlets"]', 0.00),
('00000000-0000-0000-0000-000000000413', '00000000-0000-0000-0000-000000000004', 'Grand Levine Boardroom', 16, '["Grand executive conference table", "4K telepresence"]', 100.00),
('00000000-0000-0000-0000-000000000414', '00000000-0000-0000-0000-000000000004', 'Penthouse Training Classroom', 12, '["Collab screen", "Whiteboard walls"]', 50.00),
('00000000-0000-0000-0000-000000000415', '00000000-0000-0000-0000-000000000004', 'Grand Reception Hall & Lounge', 20, '["Lounge sofas", "Reception deck", "Specialty espresso"]', 65.00),
('00000000-0000-0000-0000-000000000416', '00000000-0000-0000-0000-000000000004', 'Zen Wellness Terrace & Relaxation', 10, '["Outdoor terrace", "Massage chairs", "Ambient sounds"]', 55.00),
('00000000-0000-0000-0000-000000000417', '00000000-0000-0000-0000-000000000004', 'Garden Passage', 8, '["Lush green walkway seating"]', 40.00),
('00000000-0000-0000-0000-000000000418', '00000000-0000-0000-0000-000000000004', 'Executive Penthouse Washrooms & WC', 4, '["Luxury fittings", "Spa & Showers"]', 0.00);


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
