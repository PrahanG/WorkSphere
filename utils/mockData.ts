import { Branch, Floor, Seat, User, Booking, MeetingRoom, RoomBooking, Visitor, Invoice, Ticket, Notification, Tenant, SubscriptionPlan, Contract, ActivityLog } from '../types';

export const mockUsers: User[] = [
  {
    "id": "00000000-0000-0000-0000-000000000901",
    "name": "Sarah Jenkins",
    "email": "sarah@jenkins.co",
    "avatar_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
  },
  {
    "id": "00000000-0000-0000-0000-000000000902",
    "name": "Michael Chang",
    "email": "mchang@techflow.io",
    "avatar_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  },
  {
    "id": "00000000-0000-0000-0000-000000000903",
    "name": "Diana Prince",
    "email": "diana@themyscira.com",
    "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
  },
  {
    "id": "00000000-0000-0000-0000-000000000904",
    "name": "Marcus Aurelius",
    "email": "marcus@stoic.org",
    "avatar_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
  },
  {
    "id": "00000000-0000-0000-0000-000000000905",
    "name": "Elon M.",
    "email": "elon@spacex.com",
    "avatar_url": "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=150"
  }
];

export const mockBranches: Branch[] = [
  {
    "id": "00000000-0000-0000-0000-000000000001",
    "name": "Austin Downtown",
    "address": "701 Brazos St, Austin, TX 78701",
    "phone": "+1 (512) 555-0199",
    "email": "austindowntown@work-sphere.com"
  },
  {
    "id": "00000000-0000-0000-0000-000000000002",
    "name": "Silicon Valley Hub",
    "address": "440 N Bernardo Ave, Mountain View, CA 94043",
    "phone": "+1 (650) 555-0144",
    "email": "siliconvalleyhub@work-sphere.com"
  },
  {
    "id": "00000000-0000-0000-0000-000000000003",
    "name": "New York Flatiron",
    "address": "156 5th Ave, New York, NY 10010",
    "phone": "+1 (212) 555-0177",
    "email": "newyorkflatiron@work-sphere.com"
  },
  {
    "id": "00000000-0000-0000-0000-000000000004",
    "name": "Hyderabad HiTech City",
    "address": "Plot 12, HiTech City, Hyderabad, TS 500081",
    "phone": "+91 40 5550 1888",
    "email": "hyderabadhitechcity@work-sphere.com"
  }
];

export const mockFloors: Floor[] = [
  {
    "id": "00000000-0000-0000-0000-000000000101",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Austin Ground Lobby",
    "level": 1
  },
  {
    "id": "00000000-0000-0000-0000-000000000102",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Austin Premium Suites",
    "level": 2
  },
  {
    "id": "00000000-0000-0000-0000-000000000103",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Austin Tech Hacking Lab",
    "level": 3
  },
  {
    "id": "00000000-0000-0000-0000-000000000104",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Austin Penthouse Executive",
    "level": 4
  },
  {
    "id": "00000000-0000-0000-0000-000000000201",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "SV Ground Lobby",
    "level": 1
  },
  {
    "id": "00000000-0000-0000-0000-000000000202",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "SV Premium Suites",
    "level": 2
  },
  {
    "id": "00000000-0000-0000-0000-000000000203",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "SV Tech Hacking Lab",
    "level": 3
  },
  {
    "id": "00000000-0000-0000-0000-000000000204",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "SV Penthouse Executive",
    "level": 4
  },
  {
    "id": "00000000-0000-0000-0000-000000000301",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Flatiron Ground Lobby",
    "level": 1
  },
  {
    "id": "00000000-0000-0000-0000-000000000302",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Flatiron Premium Suites",
    "level": 2
  },
  {
    "id": "00000000-0000-0000-0000-000000000303",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Flatiron Tech Hacking Lab",
    "level": 3
  },
  {
    "id": "00000000-0000-0000-0000-000000000304",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Flatiron Penthouse Executive",
    "level": 4
  },
  {
    "id": "00000000-0000-0000-0000-000000000401",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Hyderabad Ground Lobby",
    "level": 1
  },
  {
    "id": "00000000-0000-0000-0000-000000000402",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Hyderabad Premium Suites",
    "level": 2
  },
  {
    "id": "00000000-0000-0000-0000-000000000403",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Hyderabad Tech Hacking Lab",
    "level": 3
  },
  {
    "id": "00000000-0000-0000-0000-000000000404",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Hyderabad Penthouse Executive",
    "level": 4
  }
];

export const mockSeats: Seat[] = [
  {
    "id": "00000000-0000-0000-0000-000000010101",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010102",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk A2",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Sarah Jenkins"
  },
  {
    "id": "00000000-0000-0000-0000-000000010103",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010104",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk A4",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Michael Chang"
  },
  {
    "id": "00000000-0000-0000-0000-000000010105",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk B1",
    "status": "occupied",
    "pos_x": 40.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000010106",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Desk B2",
    "status": "available",
    "pos_x": 51.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010107",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Lounge Node",
    "status": "available",
    "pos_x": 64.1,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 20,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010108",
    "floor_id": "00000000-0000-0000-0000-000000000101",
    "name": "Premium Office",
    "status": "occupied",
    "pos_x": 12,
    "pos_y": 30.5,
    "type": "premium_suite",
    "hourly_rate": 120,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000010201",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Suite 201",
    "status": "occupied",
    "pos_x": 15,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000010202",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Suite 202",
    "status": "available",
    "pos_x": 40,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010203",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Suite 203",
    "status": "occupied",
    "pos_x": 65,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 85,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000010204",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Suite 204 (Classroom)",
    "status": "available",
    "pos_x": 85,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010205",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Desk C1",
    "status": "available",
    "pos_x": 25,
    "pos_y": 70,
    "type": "hotdesk",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010206",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Desk C2",
    "status": "occupied",
    "pos_x": 50,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": "Marcus Aurelius"
  },
  {
    "id": "00000000-0000-0000-0000-000000010207",
    "floor_id": "00000000-0000-0000-0000-000000000102",
    "name": "Desk C3",
    "status": "available",
    "pos_x": 75,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010301",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Desk A1",
    "status": "occupied",
    "pos_x": 18,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": "Alex Rivera"
  },
  {
    "id": "00000000-0000-0000-0000-000000010302",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 38,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010303",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Desk A3",
    "status": "occupied",
    "pos_x": 58,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": "Jessica Alba"
  },
  {
    "id": "00000000-0000-0000-0000-000000010304",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 78,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010305",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Bay Studio A",
    "status": "occupied",
    "pos_x": 25,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": "Y-Combinator Inc."
  },
  {
    "id": "00000000-0000-0000-0000-000000010306",
    "floor_id": "00000000-0000-0000-0000-000000000103",
    "name": "Bay Studio B",
    "status": "available",
    "pos_x": 65,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010401",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 42.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010402",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 47.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010403",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 52.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010404",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 57.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010405",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk A",
    "status": "available",
    "pos_x": 71.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010406",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Desk B",
    "status": "available",
    "pos_x": 78.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010407",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Premium Office 1",
    "status": "available",
    "pos_x": 49,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000010408",
    "floor_id": "00000000-0000-0000-0000-000000000104",
    "name": "Premium Focus Office 2",
    "status": "available",
    "pos_x": 60,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020101",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020102",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk A2",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Sarah Jenkins"
  },
  {
    "id": "00000000-0000-0000-0000-000000020103",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020104",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk A4",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Michael Chang"
  },
  {
    "id": "00000000-0000-0000-0000-000000020105",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk B1",
    "status": "occupied",
    "pos_x": 40.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000020106",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Desk B2",
    "status": "available",
    "pos_x": 51.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020107",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Lounge Node",
    "status": "available",
    "pos_x": 64.1,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 20,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020108",
    "floor_id": "00000000-0000-0000-0000-000000000201",
    "name": "Premium Office",
    "status": "occupied",
    "pos_x": 12,
    "pos_y": 30.5,
    "type": "premium_suite",
    "hourly_rate": 120,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000020201",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Suite 201",
    "status": "occupied",
    "pos_x": 15,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000020202",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Suite 202",
    "status": "available",
    "pos_x": 40,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020203",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Suite 203",
    "status": "occupied",
    "pos_x": 65,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 85,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000020204",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Suite 204 (Classroom)",
    "status": "available",
    "pos_x": 85,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020205",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Desk C1",
    "status": "available",
    "pos_x": 25,
    "pos_y": 70,
    "type": "hotdesk",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020206",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Desk C2",
    "status": "occupied",
    "pos_x": 50,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": "Marcus Aurelius"
  },
  {
    "id": "00000000-0000-0000-0000-000000020207",
    "floor_id": "00000000-0000-0000-0000-000000000202",
    "name": "Desk C3",
    "status": "available",
    "pos_x": 75,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020301",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Desk A1",
    "status": "occupied",
    "pos_x": 18,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": "Alex Rivera"
  },
  {
    "id": "00000000-0000-0000-0000-000000020302",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 38,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020303",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Desk A3",
    "status": "occupied",
    "pos_x": 58,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": "Jessica Alba"
  },
  {
    "id": "00000000-0000-0000-0000-000000020304",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 78,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020305",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Bay Studio A",
    "status": "occupied",
    "pos_x": 25,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": "Y-Combinator Inc."
  },
  {
    "id": "00000000-0000-0000-0000-000000020306",
    "floor_id": "00000000-0000-0000-0000-000000000203",
    "name": "Bay Studio B",
    "status": "available",
    "pos_x": 65,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020401",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 42.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020402",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 47.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020403",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 52.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020404",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 57.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020405",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk A",
    "status": "available",
    "pos_x": 71.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020406",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Desk B",
    "status": "available",
    "pos_x": 78.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020407",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Premium Office 1",
    "status": "available",
    "pos_x": 49,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000020408",
    "floor_id": "00000000-0000-0000-0000-000000000204",
    "name": "Premium Focus Office 2",
    "status": "available",
    "pos_x": 60,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030101",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030102",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk A2",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Sarah Jenkins"
  },
  {
    "id": "00000000-0000-0000-0000-000000030103",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030104",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk A4",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Michael Chang"
  },
  {
    "id": "00000000-0000-0000-0000-000000030105",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk B1",
    "status": "occupied",
    "pos_x": 40.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000030106",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Desk B2",
    "status": "available",
    "pos_x": 51.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030107",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Lounge Node",
    "status": "available",
    "pos_x": 64.1,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 20,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030108",
    "floor_id": "00000000-0000-0000-0000-000000000301",
    "name": "Premium Office",
    "status": "occupied",
    "pos_x": 12,
    "pos_y": 30.5,
    "type": "premium_suite",
    "hourly_rate": 120,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000030201",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Suite 201",
    "status": "occupied",
    "pos_x": 15,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000030202",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Suite 202",
    "status": "available",
    "pos_x": 40,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030203",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Suite 203",
    "status": "occupied",
    "pos_x": 65,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 85,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000030204",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Suite 204 (Classroom)",
    "status": "available",
    "pos_x": 85,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030205",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Desk C1",
    "status": "available",
    "pos_x": 25,
    "pos_y": 70,
    "type": "hotdesk",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030206",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Desk C2",
    "status": "occupied",
    "pos_x": 50,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": "Marcus Aurelius"
  },
  {
    "id": "00000000-0000-0000-0000-000000030207",
    "floor_id": "00000000-0000-0000-0000-000000000302",
    "name": "Desk C3",
    "status": "available",
    "pos_x": 75,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030301",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Desk A1",
    "status": "occupied",
    "pos_x": 18,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": "Alex Rivera"
  },
  {
    "id": "00000000-0000-0000-0000-000000030302",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 38,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030303",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Desk A3",
    "status": "occupied",
    "pos_x": 58,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": "Jessica Alba"
  },
  {
    "id": "00000000-0000-0000-0000-000000030304",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 78,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030305",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Bay Studio A",
    "status": "occupied",
    "pos_x": 25,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": "Y-Combinator Inc."
  },
  {
    "id": "00000000-0000-0000-0000-000000030306",
    "floor_id": "00000000-0000-0000-0000-000000000303",
    "name": "Bay Studio B",
    "status": "available",
    "pos_x": 65,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030401",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 42.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030402",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 47.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030403",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 52.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030404",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 57.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030405",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk A",
    "status": "available",
    "pos_x": 71.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030406",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Desk B",
    "status": "available",
    "pos_x": 78.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030407",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Premium Office 1",
    "status": "available",
    "pos_x": 49,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000030408",
    "floor_id": "00000000-0000-0000-0000-000000000304",
    "name": "Premium Focus Office 2",
    "status": "available",
    "pos_x": 60,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040101",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040102",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk A2",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 17.3,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Sarah Jenkins"
  },
  {
    "id": "00000000-0000-0000-0000-000000040103",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 44.1,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040104",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk A4",
    "status": "occupied",
    "pos_x": 51.7,
    "pos_y": 38.5,
    "type": "hotdesk",
    "hourly_rate": 15,
    "occupant_name": "Michael Chang"
  },
  {
    "id": "00000000-0000-0000-0000-000000040105",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk B1",
    "status": "occupied",
    "pos_x": 40.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000040106",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Desk B2",
    "status": "available",
    "pos_x": 51.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040107",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Lounge Node",
    "status": "available",
    "pos_x": 64.1,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 20,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040108",
    "floor_id": "00000000-0000-0000-0000-000000000401",
    "name": "Premium Office",
    "status": "occupied",
    "pos_x": 12,
    "pos_y": 30.5,
    "type": "premium_suite",
    "hourly_rate": 120,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000040201",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Suite 201",
    "status": "occupied",
    "pos_x": 15,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": "Diana Prince"
  },
  {
    "id": "00000000-0000-0000-0000-000000040202",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Suite 202",
    "status": "available",
    "pos_x": 40,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 80,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040203",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Suite 203",
    "status": "occupied",
    "pos_x": 65,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 85,
    "occupant_name": "Stark Industries"
  },
  {
    "id": "00000000-0000-0000-0000-000000040204",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Suite 204 (Classroom)",
    "status": "available",
    "pos_x": 85,
    "pos_y": 25,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040205",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Desk C1",
    "status": "available",
    "pos_x": 25,
    "pos_y": 70,
    "type": "hotdesk",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040206",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Desk C2",
    "status": "occupied",
    "pos_x": 50,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": "Marcus Aurelius"
  },
  {
    "id": "00000000-0000-0000-0000-000000040207",
    "floor_id": "00000000-0000-0000-0000-000000000402",
    "name": "Desk C3",
    "status": "available",
    "pos_x": 75,
    "pos_y": 70,
    "type": "dedicated",
    "hourly_rate": 30,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040301",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Desk A1",
    "status": "occupied",
    "pos_x": 18,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": "Alex Rivera"
  },
  {
    "id": "00000000-0000-0000-0000-000000040302",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 38,
    "pos_y": 25,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040303",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Desk A3",
    "status": "occupied",
    "pos_x": 58,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": "Jessica Alba"
  },
  {
    "id": "00000000-0000-0000-0000-000000040304",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 78,
    "pos_y": 25,
    "type": "dedicated",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040305",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Bay Studio A",
    "status": "occupied",
    "pos_x": 25,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": "Y-Combinator Inc."
  },
  {
    "id": "00000000-0000-0000-0000-000000040306",
    "floor_id": "00000000-0000-0000-0000-000000000403",
    "name": "Bay Studio B",
    "status": "available",
    "pos_x": 65,
    "pos_y": 65,
    "type": "premium_suite",
    "hourly_rate": 75,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040401",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk A1",
    "status": "available",
    "pos_x": 42.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040402",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk A2",
    "status": "available",
    "pos_x": 47.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040403",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk A3",
    "status": "available",
    "pos_x": 52.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040404",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk A4",
    "status": "available",
    "pos_x": 57.5,
    "pos_y": 75,
    "type": "hotdesk",
    "hourly_rate": 18,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040405",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk A",
    "status": "available",
    "pos_x": 71.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040406",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Desk B",
    "status": "available",
    "pos_x": 78.5,
    "pos_y": 83.6,
    "type": "dedicated",
    "hourly_rate": 25,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040407",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Premium Office 1",
    "status": "available",
    "pos_x": 49,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  },
  {
    "id": "00000000-0000-0000-0000-000000040408",
    "floor_id": "00000000-0000-0000-0000-000000000404",
    "name": "Premium Focus Office 2",
    "status": "available",
    "pos_x": 60,
    "pos_y": 5,
    "type": "premium_suite",
    "hourly_rate": 90,
    "occupant_name": ""
  }
];

export const mockBookings: Booking[] = [
  {
    "id": "bk1",
    "seat_id": "00000000-0000-0000-0000-000000010102",
    "user_id": "00000000-0000-0000-0000-000000000901",
    "start_time": "2026-05-24T08:00:00Z",
    "end_time": "2026-05-24T18:00:00Z",
    "status": "active",
    "total_price": 150,
    "user_name": "Sarah Jenkins",
    "seat_name": "Desk A2"
  },
  {
    "id": "bk2",
    "seat_id": "00000000-0000-0000-0000-000000010104",
    "user_id": "00000000-0000-0000-0000-000000000902",
    "start_time": "2026-05-24T09:00:00Z",
    "end_time": "2026-05-24T17:00:00Z",
    "status": "active",
    "total_price": 120,
    "user_name": "Michael Chang",
    "seat_name": "Desk A4"
  },
  {
    "id": "bk3",
    "seat_id": "00000000-0000-0000-0000-000000010105",
    "user_id": "00000000-0000-0000-0000-000000000903",
    "start_time": "2026-05-20T08:00:00Z",
    "end_time": "2026-05-25T18:00:00Z",
    "status": "active",
    "total_price": 750,
    "user_name": "Diana Prince",
    "seat_name": "Desk B1"
  }
];

export const mockMeetingRooms: MeetingRoom[] = [
  {
    "id": "00000000-0000-0000-0000-000000000101",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Boardroom",
    "capacity": 12,
    "amenities": [
      "4K Display",
      "JBL Video Conf",
      "Whiteboard",
      "Coffee Bar"
    ],
    "hourly_rate": 75
  },
  {
    "id": "00000000-0000-0000-0000-000000000102",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Work & Collaboration Studio",
    "capacity": 8,
    "amenities": [
      "Interactive TV",
      "Whiteboard",
      "Fiber Wifi"
    ],
    "hourly_rate": 45
  },
  {
    "id": "00000000-0000-0000-0000-000000000103",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Classroom",
    "capacity": 15,
    "amenities": [
      "Projector",
      "Large Whiteboard",
      "Modular Desks"
    ],
    "hourly_rate": 60
  },
  {
    "id": "00000000-0000-0000-0000-000000000104",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Lobby Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000105",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "WorkSphere Café & Espresso Lounge",
    "capacity": 20,
    "amenities": [
      "Coffee Machine",
      "Soft seating",
      "Café bar"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000106",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Executive Boardroom",
    "capacity": 16,
    "amenities": [
      "UHD Screen",
      "Video conferencing",
      "Premium acoustics"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000107",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "VIP Lounge",
    "capacity": 8,
    "amenities": [
      "Soft seating",
      "Minibar",
      "Ambient lighting"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000108",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Executive Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium fittings",
      "Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000109",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Hardware Maker Lab & Classroom",
    "capacity": 10,
    "amenities": [
      "Lab tools",
      "3D Printers",
      "Soldering stations"
    ],
    "hourly_rate": 85
  },
  {
    "id": "00000000-0000-0000-0000-000000000110",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Pitch Event Arena Boardroom",
    "capacity": 30,
    "amenities": [
      "Stadium seating",
      "High power projector",
      "Global live streaming"
    ],
    "hourly_rate": 120
  },
  {
    "id": "00000000-0000-0000-0000-000000000111",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Tech Corridor Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000112",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Collaborative Lounge Bench",
    "capacity": 12,
    "amenities": [
      "Cozy bench seating",
      "Power outlets"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000113",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Grand Levine Boardroom",
    "capacity": 16,
    "amenities": [
      "Grand executive conference table",
      "4K telepresence"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000114",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Penthouse Training Classroom",
    "capacity": 12,
    "amenities": [
      "Collab screen",
      "Whiteboard walls"
    ],
    "hourly_rate": 50
  },
  {
    "id": "00000000-0000-0000-0000-000000000115",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Grand Reception Hall & Lounge",
    "capacity": 20,
    "amenities": [
      "Lounge sofas",
      "Reception deck",
      "Specialty espresso"
    ],
    "hourly_rate": 65
  },
  {
    "id": "00000000-0000-0000-0000-000000000116",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Zen Wellness Terrace & Relaxation",
    "capacity": 10,
    "amenities": [
      "Outdoor terrace",
      "Massage chairs",
      "Ambient sounds"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000117",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Garden Passage",
    "capacity": 8,
    "amenities": [
      "Lush green walkway seating"
    ],
    "hourly_rate": 40
  },
  {
    "id": "00000000-0000-0000-0000-000000000118",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "name": "Executive Penthouse Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Luxury fittings",
      "Spa & Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000201",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Boardroom",
    "capacity": 12,
    "amenities": [
      "4K Display",
      "JBL Video Conf",
      "Whiteboard",
      "Coffee Bar"
    ],
    "hourly_rate": 75
  },
  {
    "id": "00000000-0000-0000-0000-000000000202",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Work & Collaboration Studio",
    "capacity": 8,
    "amenities": [
      "Interactive TV",
      "Whiteboard",
      "Fiber Wifi"
    ],
    "hourly_rate": 45
  },
  {
    "id": "00000000-0000-0000-0000-000000000203",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Classroom",
    "capacity": 15,
    "amenities": [
      "Projector",
      "Large Whiteboard",
      "Modular Desks"
    ],
    "hourly_rate": 60
  },
  {
    "id": "00000000-0000-0000-0000-000000000204",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Lobby Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000205",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "WorkSphere Café & Espresso Lounge",
    "capacity": 20,
    "amenities": [
      "Coffee Machine",
      "Soft seating",
      "Café bar"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000206",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Executive Boardroom",
    "capacity": 16,
    "amenities": [
      "UHD Screen",
      "Video conferencing",
      "Premium acoustics"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000207",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "VIP Lounge",
    "capacity": 8,
    "amenities": [
      "Soft seating",
      "Minibar",
      "Ambient lighting"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000208",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Executive Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium fittings",
      "Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000209",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Hardware Maker Lab & Classroom",
    "capacity": 10,
    "amenities": [
      "Lab tools",
      "3D Printers",
      "Soldering stations"
    ],
    "hourly_rate": 85
  },
  {
    "id": "00000000-0000-0000-0000-000000000210",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Pitch Event Arena Boardroom",
    "capacity": 30,
    "amenities": [
      "Stadium seating",
      "High power projector",
      "Global live streaming"
    ],
    "hourly_rate": 120
  },
  {
    "id": "00000000-0000-0000-0000-000000000211",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Tech Corridor Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000212",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Collaborative Lounge Bench",
    "capacity": 12,
    "amenities": [
      "Cozy bench seating",
      "Power outlets"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000213",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Grand Levine Boardroom",
    "capacity": 16,
    "amenities": [
      "Grand executive conference table",
      "4K telepresence"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000214",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Penthouse Training Classroom",
    "capacity": 12,
    "amenities": [
      "Collab screen",
      "Whiteboard walls"
    ],
    "hourly_rate": 50
  },
  {
    "id": "00000000-0000-0000-0000-000000000215",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Grand Reception Hall & Lounge",
    "capacity": 20,
    "amenities": [
      "Lounge sofas",
      "Reception deck",
      "Specialty espresso"
    ],
    "hourly_rate": 65
  },
  {
    "id": "00000000-0000-0000-0000-000000000216",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Zen Wellness Terrace & Relaxation",
    "capacity": 10,
    "amenities": [
      "Outdoor terrace",
      "Massage chairs",
      "Ambient sounds"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000217",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Garden Passage",
    "capacity": 8,
    "amenities": [
      "Lush green walkway seating"
    ],
    "hourly_rate": 40
  },
  {
    "id": "00000000-0000-0000-0000-000000000218",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "name": "Executive Penthouse Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Luxury fittings",
      "Spa & Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000301",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Boardroom",
    "capacity": 12,
    "amenities": [
      "4K Display",
      "JBL Video Conf",
      "Whiteboard",
      "Coffee Bar"
    ],
    "hourly_rate": 75
  },
  {
    "id": "00000000-0000-0000-0000-000000000302",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Work & Collaboration Studio",
    "capacity": 8,
    "amenities": [
      "Interactive TV",
      "Whiteboard",
      "Fiber Wifi"
    ],
    "hourly_rate": 45
  },
  {
    "id": "00000000-0000-0000-0000-000000000303",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Classroom",
    "capacity": 15,
    "amenities": [
      "Projector",
      "Large Whiteboard",
      "Modular Desks"
    ],
    "hourly_rate": 60
  },
  {
    "id": "00000000-0000-0000-0000-000000000304",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Lobby Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000305",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "WorkSphere Café & Espresso Lounge",
    "capacity": 20,
    "amenities": [
      "Coffee Machine",
      "Soft seating",
      "Café bar"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000306",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Executive Boardroom",
    "capacity": 16,
    "amenities": [
      "UHD Screen",
      "Video conferencing",
      "Premium acoustics"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000307",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "VIP Lounge",
    "capacity": 8,
    "amenities": [
      "Soft seating",
      "Minibar",
      "Ambient lighting"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000308",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Executive Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium fittings",
      "Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000309",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Hardware Maker Lab & Classroom",
    "capacity": 10,
    "amenities": [
      "Lab tools",
      "3D Printers",
      "Soldering stations"
    ],
    "hourly_rate": 85
  },
  {
    "id": "00000000-0000-0000-0000-000000000310",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Pitch Event Arena Boardroom",
    "capacity": 30,
    "amenities": [
      "Stadium seating",
      "High power projector",
      "Global live streaming"
    ],
    "hourly_rate": 120
  },
  {
    "id": "00000000-0000-0000-0000-000000000311",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Tech Corridor Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000312",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Collaborative Lounge Bench",
    "capacity": 12,
    "amenities": [
      "Cozy bench seating",
      "Power outlets"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000313",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Grand Levine Boardroom",
    "capacity": 16,
    "amenities": [
      "Grand executive conference table",
      "4K telepresence"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000314",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Penthouse Training Classroom",
    "capacity": 12,
    "amenities": [
      "Collab screen",
      "Whiteboard walls"
    ],
    "hourly_rate": 50
  },
  {
    "id": "00000000-0000-0000-0000-000000000315",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Grand Reception Hall & Lounge",
    "capacity": 20,
    "amenities": [
      "Lounge sofas",
      "Reception deck",
      "Specialty espresso"
    ],
    "hourly_rate": 65
  },
  {
    "id": "00000000-0000-0000-0000-000000000316",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Zen Wellness Terrace & Relaxation",
    "capacity": 10,
    "amenities": [
      "Outdoor terrace",
      "Massage chairs",
      "Ambient sounds"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000317",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Garden Passage",
    "capacity": 8,
    "amenities": [
      "Lush green walkway seating"
    ],
    "hourly_rate": 40
  },
  {
    "id": "00000000-0000-0000-0000-000000000318",
    "branch_id": "00000000-0000-0000-0000-000000000003",
    "name": "Executive Penthouse Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Luxury fittings",
      "Spa & Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000401",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Boardroom",
    "capacity": 12,
    "amenities": [
      "4K Display",
      "JBL Video Conf",
      "Whiteboard",
      "Coffee Bar"
    ],
    "hourly_rate": 75
  },
  {
    "id": "00000000-0000-0000-0000-000000000402",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Work & Collaboration Studio",
    "capacity": 8,
    "amenities": [
      "Interactive TV",
      "Whiteboard",
      "Fiber Wifi"
    ],
    "hourly_rate": 45
  },
  {
    "id": "00000000-0000-0000-0000-000000000403",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Classroom",
    "capacity": 15,
    "amenities": [
      "Projector",
      "Large Whiteboard",
      "Modular Desks"
    ],
    "hourly_rate": 60
  },
  {
    "id": "00000000-0000-0000-0000-000000000404",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Lobby Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000405",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "WorkSphere Café & Espresso Lounge",
    "capacity": 20,
    "amenities": [
      "Coffee Machine",
      "Soft seating",
      "Café bar"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000406",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Executive Boardroom",
    "capacity": 16,
    "amenities": [
      "UHD Screen",
      "Video conferencing",
      "Premium acoustics"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000407",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "VIP Lounge",
    "capacity": 8,
    "amenities": [
      "Soft seating",
      "Minibar",
      "Ambient lighting"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000408",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Executive Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Premium fittings",
      "Showers"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000409",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Hardware Maker Lab & Classroom",
    "capacity": 10,
    "amenities": [
      "Lab tools",
      "3D Printers",
      "Soldering stations"
    ],
    "hourly_rate": 85
  },
  {
    "id": "00000000-0000-0000-0000-000000000410",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Pitch Event Arena Boardroom",
    "capacity": 30,
    "amenities": [
      "Stadium seating",
      "High power projector",
      "Global live streaming"
    ],
    "hourly_rate": 120
  },
  {
    "id": "00000000-0000-0000-0000-000000000411",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Tech Corridor Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Restroom amenities"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000412",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Collaborative Lounge Bench",
    "capacity": 12,
    "amenities": [
      "Cozy bench seating",
      "Power outlets"
    ],
    "hourly_rate": 0
  },
  {
    "id": "00000000-0000-0000-0000-000000000413",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Grand Levine Boardroom",
    "capacity": 16,
    "amenities": [
      "Grand executive conference table",
      "4K telepresence"
    ],
    "hourly_rate": 100
  },
  {
    "id": "00000000-0000-0000-0000-000000000414",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Penthouse Training Classroom",
    "capacity": 12,
    "amenities": [
      "Collab screen",
      "Whiteboard walls"
    ],
    "hourly_rate": 50
  },
  {
    "id": "00000000-0000-0000-0000-000000000415",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Grand Reception Hall & Lounge",
    "capacity": 20,
    "amenities": [
      "Lounge sofas",
      "Reception deck",
      "Specialty espresso"
    ],
    "hourly_rate": 65
  },
  {
    "id": "00000000-0000-0000-0000-000000000416",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Zen Wellness Terrace & Relaxation",
    "capacity": 10,
    "amenities": [
      "Outdoor terrace",
      "Massage chairs",
      "Ambient sounds"
    ],
    "hourly_rate": 55
  },
  {
    "id": "00000000-0000-0000-0000-000000000417",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Garden Passage",
    "capacity": 8,
    "amenities": [
      "Lush green walkway seating"
    ],
    "hourly_rate": 40
  },
  {
    "id": "00000000-0000-0000-0000-000000000418",
    "branch_id": "00000000-0000-0000-0000-000000000004",
    "name": "Executive Penthouse Washrooms & WC",
    "capacity": 4,
    "amenities": [
      "Luxury fittings",
      "Spa & Showers"
    ],
    "hourly_rate": 0
  }
];

export const mockRoomBookings: RoomBooking[] = [
  {
    "id": "rb1",
    "room_id": "00000000-0000-0000-0000-000000000101",
    "user_id": "00000000-0000-0000-0000-000000000903",
    "start_time": "2026-05-24T10:00:00Z",
    "end_time": "2026-05-24T12:00:00Z",
    "status": "active",
    "user_name": "Diana Prince",
    "room_name": "Boardroom"
  },
  {
    "id": "rb2",
    "room_id": "00000000-0000-0000-0000-000000000102",
    "user_id": "00000000-0000-0000-0000-000000000901",
    "start_time": "2026-05-24T14:00:00Z",
    "end_time": "2026-05-24T15:30:00Z",
    "status": "active",
    "user_name": "Sarah Jenkins",
    "room_name": "Work & Collaboration Studio"
  }
];

export const mockVisitors: Visitor[] = [
  {
    "id": "v1",
    "branch_id": "b1",
    "name": "Alice Smith",
    "email": "alice@wanderlust.com",
    "company": "Wanderlust Media",
    "host_id": "00000000-0000-0000-0000-000000000903",
    "host_name": "Diana Prince",
    "expected_arrival": "2026-05-24T10:30:00Z",
    "status": "checked_in",
    "checked_in_time": "2026-05-24T10:28:00Z",
    "purpose": "Product Strategy Sync"
  },
  {
    "id": "v2",
    "branch_id": "b2",
    "name": "Bob Johnson",
    "email": "bob@builders.co",
    "company": "Build Fast LLC",
    "host_id": "00000000-0000-0000-0000-000000000901",
    "host_name": "Sarah Jenkins",
    "expected_arrival": "2026-05-24T14:00:00Z",
    "status": "registered",
    "purpose": "Service Onboarding Interview"
  },
  {
    "id": "v3",
    "branch_id": "b1",
    "name": "Charlie Green",
    "email": "charlie@vert.design",
    "company": "Vert Studio",
    "host_id": "00000000-0000-0000-0000-000000000902",
    "host_name": "Michael Chang",
    "expected_arrival": "2026-05-24T09:00:00Z",
    "status": "checked_out",
    "checked_in_time": "2026-05-24T08:55:00Z",
    "checked_out_time": "2026-05-24T11:45:00Z",
    "purpose": "Interior Architecture Review"
  }
];

export const mockInvoices: Invoice[] = [
  {
    "id": "inv101",
    "client_id": "00000000-0000-0000-0000-000000000901",
    "client_name": "Sarah Jenkins",
    "client_email": "sarah@jenkins.co",
    "amount": 840,
    "status": "paid",
    "issue_date": "2026-05-01",
    "due_date": "2026-05-15"
  },
  {
    "id": "inv102",
    "client_id": "00000000-0000-0000-0000-000000000902",
    "client_name": "Michael Chang",
    "client_email": "mchang@techflow.io",
    "amount": 1250,
    "status": "pending",
    "issue_date": "2026-05-15",
    "due_date": "2026-05-30"
  },
  {
    "id": "inv103",
    "client_id": "00000000-0000-0000-0000-000000000903",
    "client_name": "Diana Prince",
    "client_email": "diana@themyscira.com",
    "amount": 2400,
    "status": "paid",
    "issue_date": "2026-05-01",
    "due_date": "2026-05-15"
  },
  {
    "id": "inv104",
    "client_id": "00000000-0000-0000-0000-000000000904",
    "client_name": "Marcus Aurelius",
    "client_email": "marcus@stoic.org",
    "amount": 350,
    "status": "overdue",
    "issue_date": "2026-04-20",
    "due_date": "2026-05-05"
  },
  {
    "id": "inv105",
    "client_id": "00000000-0000-0000-0000-000000000905",
    "client_name": "Elon M.",
    "client_email": "elon@spacex.com",
    "amount": 5400,
    "status": "pending",
    "issue_date": "2026-05-20",
    "due_date": "2026-06-05"
  }
];

export const mockTickets: Ticket[] = [
  {
    "id": "tk1",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "branch_name": "Austin Downtown",
    "title": "Main Hall AC Leaking Water",
    "description": "The air conditioner above Desk A4 has started dripping water on the floor carpet. Needs technician inspection asap.",
    "status": "open",
    "priority": "high",
    "created_by": "00000000-0000-0000-0000-000000000901",
    "created_by_name": "Sarah Jenkins",
    "created_at": "2026-05-24T08:15:00Z"
  },
  {
    "id": "tk2",
    "branch_id": "00000000-0000-0000-0000-000000000001",
    "branch_name": "Austin Downtown",
    "title": "Espresso Machine Refill Needed",
    "description": "The kitchen espresso machine is out of fresh milk and premium dark roast beans.",
    "status": "in_progress",
    "priority": "low",
    "created_by": "00000000-0000-0000-0000-000000000903",
    "created_by_name": "Diana Prince",
    "created_at": "2026-05-24T09:45:00Z"
  },
  {
    "id": "tk3",
    "branch_id": "00000000-0000-0000-0000-000000000002",
    "branch_name": "Silicon Valley Hub",
    "title": "Podcast Mic #2 Crackling Noise",
    "description": "During standard recording sessions, Podcast mic number 2 exhibits heavy statics on audio track.",
    "status": "open",
    "priority": "medium",
    "created_by": "00000000-0000-0000-0000-000000000902",
    "created_by_name": "Michael Chang",
    "created_at": "2026-05-23T11:00:00Z"
  }
];

export const mockNotifications: Notification[] = [
  {
    "id": "n1",
    "user_id": "current_user",
    "title": "Welcome Center Activated",
    "message": "Your Multi-Branch management platform is active. Current branch Austin Downtown.",
    "read": false,
    "created_at": "2026-05-24T07:00:00Z"
  },
  {
    "id": "n2",
    "user_id": "current_user",
    "title": "Visitor Arrived",
    "message": "Alice Smith has checked in at the Front Lobby to meet Diana Prince.",
    "read": false,
    "created_at": "2026-05-24T10:28:00Z"
  }
];

export const mockTenants: Tenant[] = [
  {
    "id": "00000000-0000-0000-0000-0000000000a1",
    "name": "WorkSphere",
    "accent_color": "indigo",
    "branches": [
      "00000000-0000-0000-0000-000000000001",
      "00000000-0000-0000-0000-000000000003",
      "00000000-0000-0000-0000-000000000004"
    ]
  },
  {
    "id": "00000000-0000-0000-0000-0000000000a2",
    "name": "Apex Labs Coworking",
    "accent_color": "emerald",
    "branches": [
      "00000000-0000-0000-0000-000000000002"
    ]
  }
];

export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    "id": "p1",
    "name": "Hot Desk Pass",
    "price": 250,
    "billing_cycle": "monthly",
    "seat_limit": 50,
    "active_seats": 18
  },
  {
    "id": "p2",
    "name": "Dedicated Desk Enclosure",
    "price": 450,
    "billing_cycle": "monthly",
    "seat_limit": 25,
    "active_seats": 12
  },
  {
    "id": "p3",
    "name": "Private Suite Cabin",
    "price": 950,
    "billing_cycle": "monthly",
    "seat_limit": 10,
    "active_seats": 4
  },
  {
    "id": "p4",
    "name": "Enterprise Corporate Floor",
    "price": 2500,
    "billing_cycle": "monthly",
    "seat_limit": 4,
    "active_seats": 2
  }
];

export const mockContracts: Contract[] = [
  {
    "id": "c1",
    "client_name": "Stark Industries",
    "plan_name": "Enterprise Corporate Floor",
    "start_date": "2025-06-01",
    "end_date": "2026-06-01",
    "renewal_date": "2026-05-28"
  },
  {
    "id": "c2",
    "client_name": "Wayne Enterprises",
    "plan_name": "Private Suite Cabin",
    "start_date": "2025-09-15",
    "end_date": "2026-09-15",
    "renewal_date": "2026-09-10"
  },
  {
    "id": "c3",
    "client_name": "Sarah Jenkins",
    "plan_name": "Dedicated Desk Enclosure",
    "start_date": "2026-01-10",
    "end_date": "2026-07-10",
    "renewal_date": "2026-07-05"
  }
];

export const mockActivityLogs: ActivityLog[] = [
  {
    "id": "act1",
    "text": "Sarah Jenkins checked-in successfully at Desk A2",
    "time": "10 mins ago",
    "badge": "Active",
    "type": "booking"
  },
  {
    "id": "act2",
    "text": "Visitor Alice Smith arrived to meet Diana Prince",
    "time": "28 mins ago",
    "badge": "Visitor",
    "type": "visitor"
  },
  {
    "id": "act3",
    "text": "Invoice inv104 is Overdue (20 days)",
    "time": "1 hour ago",
    "badge": "Finance",
    "type": "billing"
  }
];
