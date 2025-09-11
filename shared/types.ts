// Base types with snake_case (database format)
export interface DbAppointment {
  id: number;
  client_name: string;
  client_email: string;
  company: string | null;
  appointment_type: string;
  date: string;
  duration: number | null;
  notes: string | null;
  status: string;
  assigned_to: string | null;
  created_at: number;
  updated_at: number;
}

// Frontend types with camelCase
export interface Appointment {
  id: number;
  clientName: string;
  clientEmail: string;
  company: string | null;
  appointmentType: string;
  date: string;
  duration: number | null;
  notes: string | null;
  status: string;
  assignedTo: string | null;
  createdAt: number;
  updatedAt: number;
}

// Insert types that accept both formats
export interface InsertAppointment {
  date: string;
  clientName?: string;
  client_name?: string;
  clientEmail?: string;
  client_email?: string;
  appointmentType?: string;
  appointment_type?: string;
  company?: string | null;
  duration?: number | null;
  status?: string | null;
  notes?: string | null;
  assignedTo?: string | null;
  assigned_to?: string | null;
}

export interface DbSocialPost {
  id: number;
  platform: string;
  content: string;
  imageUrl: string | null;
  scheduledFor: string | null;
  status: string;
  created_at: number;
  updated_at: number;
}

export interface Resource {
  id: number;
  title: string;
  description: string;
  status: string;
  type: string | null;
  category: string | null;
  author: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface SocialPost {
  id: number;
  platform: string;
  content: string;
  imageUrl: string | null;
  scheduledFor: string | null;
  status: string;
  createdAt: number;
  updatedAt: number;
}

export interface InsertResource {
  title: string;
  description: string;
  status?: string;
  type?: string;
  category?: string;
  author?: string;
}

export interface InsertSocialPost {
  platform: string;
  content: string;
  imageUrl?: string | null;
  scheduledFor?: string | null;
  status?: string;
}

export interface AdminAction {
  id: number;
  timestamp: number;
  username: string;
  action: string;
  status: 'success' | 'failure';
  details?: string;
}

export interface InsertAdminAction {
  username: string;
  action: string;
  status: 'success' | 'failure';
  details?: string;
}

export interface DbResource {
  id: number;
  title: string;
  description: string;
  status: string;
  type: string | null;
  category: string | null;
  author: string | null;
  created_at: number;
  updated_at: number;
}
