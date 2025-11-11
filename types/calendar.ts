// types/calendar.ts
import { z } from "zod";

export enum SlotStatus {
  FREE = "FREE",
  HELD = "HELD",
  BOOKED = "BOOKED",
  BLOCKED = "BLOCKED",
}

export enum AppointmentStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  ATTENDED = "ATTENDED",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
}

export interface AppointmentInfo {
  id: string;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dni: string;
  };
}

export interface CalendarSlot {
  id: string;
  type?: string; // Opcional para slots sintéticos
  startAt: string; // ISO string from API
  endAt: string;   // ISO string from API
  status: SlotStatus;
  holdExpiresAt?: string;
  isActive?: boolean; // Opcional para slots sintéticos

  doctor: {
    id: string;
    cmp: number;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  specialty: {
    id: string;
    name: string;
  };
  clinic: {
    id: string;
    name: string;
  };

  schedule?: {
    id: string;
    doctorId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDuration: number;
    isActive: boolean;
  };

  appointment?: AppointmentInfo;
}

export interface CalendarResponse {
  dateRange: {
    start: string; // ISO
    end: string;   // ISO
  };
  slots: CalendarSlot[];
  summary: {
    totalSlots: number;
    available: number;
    booked: number;
    held: number;
    blocked: number;
  };
}

export enum CalendarView {
  DAY = "day",
  WEEK = "week",
  MONTH = "month",
}

export enum CalendarScope {
  DOCTOR = "doctor",
  PATIENT = "patient",
}

export interface CalendarQueryParams {
  start: string; // ISO date string start of range
  view: CalendarView;
  scope?: CalendarScope;
  doctorId?: string;
  clinicId?: string;
  includeUnavailable?: boolean;
}

// Zod schemas colocados aquí para compartir tipos con validaciones
export const calendarQuerySchema = z.object({
  start: z.string().min(1),
  view: z.nativeEnum(CalendarView),
  scope: z.nativeEnum(CalendarScope).optional(),
  doctorId: z.string().uuid().optional(),
  clinicId: z.string().uuid().optional(),
  includeUnavailable: z.boolean().optional(),
});

export type CalendarQuery = z.infer<typeof calendarQuerySchema>;


