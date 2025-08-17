export interface DbAppointment {
  id: number;
  client_name: string;
  client_email: string;
  company: string | null;
  appointment_type: string;
  date: string;
  duration: number;
  notes: string | null;
  status: string;
  assigned_to: string | null;
  created_at: number;
  updated_at: number;
}

export interface DbResource {
  id: number;
  title: string;
  description: string;
  status: string;
  created_at: number;
  updated_at: number;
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
