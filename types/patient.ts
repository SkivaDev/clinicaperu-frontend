export type Gender = "MALE" | "FEMALE";
export type Role = "PATIENT" | "DOCTOR" | "ADMIN";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "ATTENDED" | "CANCELLED" | "NO_SHOW";

export interface PatientStatistics {
  totalAppointments: number;
  confirmedAppointments: number;
  attendedAppointments: number;
  cancelledAppointments: number;
  lastAppointmentDate: string | null;
}

export interface PatientDetailStatistics extends PatientStatistics {
  pendingAppointments: number;
  noShowAppointments: number;
}

export interface PatientListItem {
  id: string;
  dni: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  gender: Gender;
  dayOfBirth: string;
  age: number;
  profileImage: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  statistics: PatientStatistics;
}

export interface PatientAppointment {
  id: string;
  status: AppointmentStatus;
  startAt: string;
  endAt: string;
  reason: string | null;
  doctorName: string;
  specialty: string;
  clinic: string;
  createdAt: string;
}

export interface PatientDetail {
  id: string;
  dni: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  gender: Gender;
  dayOfBirth: string;
  age: number;
  profileImage: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  statistics: PatientDetailStatistics;
  appointments: PatientAppointment[];
}

export interface CreatePatientInput {
  dni: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dayOfBirth: string;
  phone?: string;
  gender: Gender;
  profileImage?: string;
}

export interface UpdatePatientInput {
  email?: string;
  firstName?: string;
  lastName?: string;
  dayOfBirth?: string;
  phone?: string;
  gender?: Gender;
  profileImage?: string;
  isActive?: boolean;
}

export interface CanDeactivatePatientResponse {
  canDeactivate: boolean;
  reasons: string[];
  warnings: string[];
  metadata: {
    futureAppointments: number;
  };
}

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}
