import { Doctor } from "./doctor";
import { Slot } from "./slot";

export interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  effectiveFrom: Date | null;
  effectiveTo: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  slots?: Slot[];

  doctor?: Doctor;
}

export interface CreateScheduleRequest {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  effectiveFrom?: Date;
  effectiveTo?: Date;
  isActive?: boolean;
}

export interface UpdateScheduleRequest {
  schedules: CreateScheduleRequest[];
}

export interface DeactivationPreview {
  scheduleId: string;
  willDeactivate: boolean;
  affectedAppointments: number;
  appointments: any[]; // Replace 'any' with proper Appointment type if available
  policyViolation: boolean;
  message: string;
}

export interface ClinicConfig {
  openTime: string;
  closeTime: string;
  daysOpen: number[];
  // Add other config fields as needed
}

export interface ScheduleStatistics {
  totalSchedules: number;
  activeSchedules: number;
  totalSlots: number;
  bookedSlots: number;
  occupancyRate: number;
}
