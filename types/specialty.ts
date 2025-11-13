// export interface Specialty {
//     id: string;
//     name: string;
//     description: string | null;
//     isActive: boolean;
//     createdAt: string;
//     updatedAt: string;
//     doctors?: {
//         id: string
//         cmp: number
//         userId: string,
//         specialtyId: string,
//         clinicId: string
//     }[];
//   }


  export interface Specialty {
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    doctorsCount: number;
    activeDoctorsCount: number;
    upComingAppointmentsCount: number;
  }
  
  export interface CreateSpecialtyRequest {
    name: string;
    description?: string;
    isActive: boolean;
  }
  
  export interface UpdateSpecialtyRequest {
    name?: string;
    description?: string;
    isActive?: boolean;
  }

  export interface CanDeactivateResponse {
    canDeactivate: boolean;
    reasons: string[];
    warnings: string[];
    metadata?: {
      totalDoctors: number;
      activeDoctors: number;
      upcomingAppointments: number;
    };
  }