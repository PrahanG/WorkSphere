export type SeatStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';
export type SeatType = 'hotdesk' | 'dedicated' | 'premium_suite';
export type BookingStatus = 'active' | 'completed' | 'cancelled' | 'pending';
export type RoomBookingStatus = 'active' | 'completed' | 'cancelled' | 'pending';
export type VisitorStatus = 'registered' | 'checked_in' | 'checked_out';
export type InvoiceStatus = 'paid' | 'pending' | 'overdue';
export type TicketStatus = 'open' | 'in_progress' | 'resolved';
export type TicketPriority = 'low' | 'medium' | 'high';

export interface Branch {
  id: string;
  tenant_id?: string; // ⚠️ Added to enforce multi-tenancy isolation
  name: string;
  address: string;
  city?: string;    // ⚠️ Added to align with PostgreSQL schema
  state?: string;   // ⚠️ Added to align with PostgreSQL schema
  country?: string; // ⚠️ Added to align with PostgreSQL schema
  phone?: string;
  email?: string;
  created_at?: string;
}

export interface Floor {
  id: string;
  branch_id: string;
  name: string;
  level: number;
  svg_layout?: string; // ⚠️ Added to store micro-architectural CAD layout blueprint representations
  created_at?: string;
}

export interface Seat {
  id: string;
  floor_id: string;
  name: string;        // Displays UI name (e.g. OS-01)
  seat_code?: string;  // ⚠️ Added to align with DB seats.seat_code VARCHAR UNIQUE
  status: SeatStatus;
  pos_x: number;       // Percentage or layout X coordinate (0-100)
  pos_y: number;       // Percentage or layout Y coordinate (0-100)
  type: SeatType;
  hourly_rate: number;
  occupant_name?: string;
  created_at?: string;
}

export interface User {
  id: string;
  tenant_id?: string;     // ⚠️ Added to enforce multi-tenancy
  branch_id?: string;     // ⚠️ Added to link employee to local branch
  role_id?: string;       // ⚠️ Added to link to RBAC roles table
  auth_user_id?: string;  // Integrates with Supabase Auth
  name: string;
  email: string;
  phone?: string;         // ⚠️ Added to align with PostgreSQL schema
  password_hash?: string; // ⚠️ Added for auth handling
  status?: 'active' | 'inactive'; // ⚠️ Added to monitor account state
  avatar_url?: string;
  created_at?: string;
}

export interface Booking {
  id: string;
  seat_id: string;
  user_id: string;
  booking_type?: string; // ⚠️ Added to align with DB bookings.booking_type VARCHAR
  start_time: string;
  end_time: string;
  status: BookingStatus;
  total_price: number;
  created_at?: string;
  // Join display helpers
  user_name?: string;
  seat_name?: string;
}

export interface MeetingRoom {
  id: string;
  branch_id: string;
  name: string;
  capacity: number;
  amenities: string[]; // Serializes to PostgreSQL JSONB format
  hourly_rate: number;
  created_at?: string;
}

export interface RoomBooking {
  id: string;
  room_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  status: RoomBookingStatus;
  created_at?: string;
  // Join display helpers
  user_name?: string;
  room_name?: string;
}

export interface Visitor {
  id: string;
  tenant_id?: string; // ⚠️ Added to enforce multi-tenancy
  branch_id?: string; // ⚠️ Added to enforce branch-based filtering
  name: string;
  email: string;
  phone?: string;     // ⚠️ Added to align with PostgreSQL schema
  company?: string;
  host_id: string;
  host_name?: string;
  expected_arrival: string;
  status: VisitorStatus;
  checked_in_time?: string;
  checked_out_time?: string;
  purpose?: string;
  created_at?: string;
}

export interface Invoice {
  id: string;
  client_id: string;
  client_name: string;  // Display helper
  client_email: string; // Display helper
  amount: number;
  tax_amount?: number;  // ⚠️ Added to align with DB invoices.tax_amount DECIMAL
  status: InvoiceStatus;
  due_date: string;
  issue_date: string;
  issued_at?: string;   // ⚠️ Added to align with DB invoices.issued_at TIMESTAMP
  created_at?: string;
}

export interface Ticket {
  id: string;
  branch_id: string;
  branch_name?: string;
  assigned_to?: string; // ⚠️ Added to align with DB tickets.assigned_to UUID (FK to users)
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_by: string;
  created_by_name?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export type UserRole = 'super_admin' | 'branch_manager' | 'finance_manager' | 'customer';

// ==========================================
// ❌ MISSING TYPES ALIGNED WITH DB SCHEMA
// ==========================================

export interface Tenant {
  id: string;
  name: string;
  logo_url?: string;
  accent_color: 'indigo' | 'emerald' | 'violet';
  branches: string[]; // Branch IDs owned by this tenant
  subscription_plan?: string; // ⚠️ Added to align with DB tenants.subscription_plan
  status?: string;            // ⚠️ Added to align with DB tenants.status
  created_at?: string;
}

export interface Role {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
}

export interface Permission {
  id: string;
  key: string;
  description?: string;
}

export interface RolePermission {
  role_id: string;
  permission_id: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  assigned_to?: string;
  source?: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone?: string;
  status: string; // e.g., 'new' | 'contacted' | 'proposal_sent' | 'onboarded'
  notes?: string;
  created_at?: string;
}

export interface Proposal {
  id: string;
  lead_id: string;
  created_by: string;
  quotation_amount: number;
  status: string; // e.g., 'pending' | 'accepted' | 'declined'
  valid_until?: string;
  created_at?: string;
}

export interface Client {
  id: string;
  tenant_id: string;
  branch_id: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone?: string;
  plan: string;
  contract_start: string;
  contract_end: string;
  status: string; // e.g., 'active' | 'expired' | 'suspended'
  created_at?: string;
}

export interface VisitorLog {
  id: string;
  visitor_id: string;
  check_in?: string;
  check_out?: string;
  status: 'checked_in' | 'checked_out';
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_method: string;
  transaction_ref?: string;
  paid_at: string;
}

export interface Task {
  id: string;
  assigned_to?: string;
  created_by: string;
  title: string;
  description: string;
  due_date: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  sent_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billing_cycle: 'monthly' | 'yearly';
  seat_limit: number;
  active_seats: number;
}

export interface Contract {
  id: string;
  client_name: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  renewal_date: string;
}

export interface ActivityLog {
  id: string;
  text: string;
  time: string;
  badge: string;
  type: 'booking' | 'visitor' | 'ticket' | 'billing' | 'system';
}
