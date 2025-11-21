// types/doctor.ts

import { User } from "./auth";
import { Clinic } from "./clinics/clinic";
import { Specialty } from "./specialty";

export interface Doctor {
  id: string;
  cmp: number;

  isActive: boolean;
  yearsOfExperience?: number | null;
  consultationPrice?: number | null;
  attendedAppointments: number;
  attendedPatients: number;
  rating: number;
  createdAt: string;
  updatedAt: string;

  // Contadores opcionales
  upcomingAppointmentsCount?: number;
  availableSlotsCount?: number;

  // Relaciones opcionales
  schedules?: {
    id: string;
    // Aquí puedes agregar más campos según tu ScheduleResponseDto
  }[];

  user?: User;
  specialty?: Specialty;
  clinic?: Clinic;
}

export interface CreateDoctorRequest {
  cmp: number;
  isActive?: boolean;
  yearsOfExperience?: number;
  consultationPrice?: number;
  specialtyId: string;
  clinicId: string;
  profileImage?: string | null;
}

export interface UpdateDoctorRequest {
  dni?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string | null;
  dayOfBirth?: string;
  gender?: User["gender"];
  cmp?: number;
  isActive?: boolean;
  yearsOfExperience?: number | null;
  consultationPrice?: number | null;
  specialtyId?: string;
  clinicId?: string;
  password?: string;
  profileImage?: string | null;
}

// Types para datos públicos (sin información sensible)

export interface PublicDoctor {
  id: string;
  cmp: number;
  yearsOfExperience: number | null;
  consultationPrice: number | null;
  rating: number | null;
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

export interface CanDeactivateDoctorResponse {
  canDeactivate: boolean;
  reasons: string[];
  warnings: string[];
  metadata?: {
    upcomingAppointments: number;
    activeSchedules: number;
    activePatients: number;
  };
}

export interface PublicDoctorDetail extends PublicDoctor {
  schedules: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

export interface PublicDoctorsFilters {
  search?: string;
  specialtyId?: string;
  clinicId?: string;
  page?: number;
  limit?: number;
}

// Type para "Mis Doctores" del paciente (HU-027)
export interface MyDoctor {
  doctorId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  profileImage: string | null;
  cmp: number;
  rating: number;
  yearsOfExperience: number | null;
  consultationPrice: number | null;
  specialty: string;
  clinic: string;
  statistics: {
    totalAppointments: number;
    attendedAppointments: number;
    lastAppointmentDate: string; // ISO date string
  };
}
