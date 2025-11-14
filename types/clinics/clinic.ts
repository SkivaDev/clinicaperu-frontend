
export interface Clinic {
    id: string;
    name: string;
    address: string;
    ubigeoDept: string;
    ubigeoProv: string;
    ubigeoDist: string;
    phone: string | null;
    email: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    rooms?: {
      id: string;
      name: string;
      clinicId: string;
      floor: string | null;
    }[];
    doctors?: {
      id: string;
      cmp: number;
      isActive: boolean;
      yearsOfExperience: number | null;
      consultationPrice: number | null;
      attendedAppointments: number;
      attendedPatients: number;
      rating: number;
      createdAt: string;
      updatedAt: string;
      specialtyId: string;
      clinicId: string;
      userId: string;
    }[];
}

export interface CreateClinicRequest {
    name: string;
    address: string;
    ubigeoDept: string;
    ubigeoProv: string;
    ubigeoDist: string;
    phone?: string;
    email?: string;
    isActive?: boolean;
  }

export interface UpdateClinicRequest {
    name?: string;
    address?: string;
    ubigeoDept?: string;
    ubigeoProv?: string;
    ubigeoDist?: string;
    phone?: string;
    email?: string;
    isActive?: boolean;
  }

export interface CanDeactivateResponse {
    canDeactivate: boolean;
    reasons: string[];
    warnings: string[];
    metadata?: {
      activeDoctors: number;
      activeRooms: number;
      futureAppointments: number;
    };
}
