// types/doctor.ts

import { User } from "./auth";
import { Clinic } from "./clinic";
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
  }
  
  export interface UpdateDoctorRequest {
    cmp?: number;
    isActive?: boolean;
    yearsOfExperience?: number;
    consultationPrice?: number;
    specialtyId?: string;
    clinicId?: string;
  }