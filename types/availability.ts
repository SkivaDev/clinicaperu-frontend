// types/availability.ts

/**
 * Tipos para el nuevo endpoint de Availability Dashboard
 * Backend: GET /public/availability/dashboard
 */

export interface AvailabilitySlot {
  id: string;
  startAt: string; // ISO date string
  endAt: string; // ISO date string
}

export interface AvailabilityDoctor {
  id: string;
  cmp: number;
  consultationPrice: number | null;
  rating: number | null;
  user: {
    firstName: string;
    lastName: string;
    profileImage: string | null;
  };
  specialty: {
    id: string;
    name: string;
  };
  clinic: {
    id: string;
    name: string;
  };
  nextAvailableSlots: AvailabilitySlot[];
}

export interface AvailabilitySpecialty {
  id: string;
  name: string;
  description: string | null;
  availableSlots: number;
  availableDoctors: number;
}

export interface AvailabilityStats {
  totalAvailableSlots: number;
  availableDoctors: number;
  dateRange: {
    start: string; // ISO date string
    end: string; // ISO date string
  };
}

export interface AvailabilityDashboard {
  // Modo dashboard general (sin doctorId)
  specialties?: AvailabilitySpecialty[];
  doctors?: AvailabilityDoctor[];
  stats?: AvailabilityStats;
  
  // Modo calendario (con doctorId)
  doctor?: AvailabilityDoctor;
  slots?: AvailabilitySlot[];
  dateRange?: {
    start: string;
    end: string;
  };
}

export enum CalendarViewMode {
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
}

export interface AvailabilityFilters {
  // Filtros dashboard general
  specialtyId?: string;
  clinicId?: string;
  startDate?: string; // ISO date string
  
  // Filtros modo calendario
  doctorId?: string;
  view?: CalendarViewMode;
}

// Helper para convertir AvailabilityDoctor a PublicDoctor
export interface PublicDoctorFromAvailability {
  id: string;
  cmp: number;
  yearsOfExperience: number | null;
  consultationPrice: number | null;
  rating: number;
  attendedPatients: number;
  user: {
    firstName: string;
    lastName: string;
    profileImage: string | null;
    gender: "MALE" | "FEMALE";
  };
  specialty: {
    id: string;
    name: string;
  };
  clinic: {
    id: string;
    name: string;
    address: string;
  };
}
