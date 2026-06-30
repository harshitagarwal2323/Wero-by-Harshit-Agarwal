export type CivicStatus = 'reported' | 'forwarded' | 'in-progress' | 'resolved' | 'reopened';

export type CivicCategory = 
  | 'Pothole/Road' 
  | 'Water' 
  | 'Streetlight' 
  | 'Garbage/Sanitation' 
  | 'Electricity' 
  | 'Other';

export interface ResolutionUpdate {
  id: string;
  status: CivicStatus;
  description: string;
  updatedAt: string;
  proofPhotoUrl?: string;
  delayReason?: string;
}

export interface CivicIssue {
  id: string;
  title: string;
  category: CivicCategory;
  status: CivicStatus;
  location: string;
  pincode: string;
  city: string;
  state: string;
  confirmedCount: number;
  reportedAt: string;
  description: string;
  photoUrl?: string;
  assignedAuthority?: string;
  userConfirmed?: boolean;
  lat?: number;
  lng?: number;
  updates?: ResolutionUpdate[];
}

export type ViewType = 'home' | 'report' | 'track' | 'noticeboard' | 'emergency' | 'confirmation' | 'whatsapp';

export interface UserLocation {
  lat: number;
  lng: number;
  city: string;
  state: string;
  pincode: string;
  address: string;
  isManual?: boolean;
}

export interface ReportFormData {
  photo: File | null;
  photoPreview: string | null;
  address: string;
  pincode: string;
  city: string;
  state: string;
  category: CivicCategory | '';
  description: string;
  lat?: number;
  lng?: number;
}

