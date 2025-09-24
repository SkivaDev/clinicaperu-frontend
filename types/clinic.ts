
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