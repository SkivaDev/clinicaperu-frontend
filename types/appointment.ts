import { User } from "./auth";
import { Doctor } from "./doctor";
import { Slot } from "./slot";
import { MedicalRecord } from "./medical-record";
import { Payment } from "./payment";

enum AppointmentStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    ATTENDED = "ATTENDED",
    CANCELLED = "CANCELLED",
    NO_SHOW = "NO_SHOW"
  }
  

export interface Appointment {
    id: string;
    status: AppointmentStatus; // PENDING, CONFIRMED, ATTENDED, CANCELLED, NO_SHOW
    reason: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    confirmedAt?: Date;
    cancelledAt?: Date;
    attendedAt?: Date;

    slot?: Slot;
    doctor?: Doctor;
    user?: User;
    medicalRecord?: MedicalRecord;
    payment?: Payment;
}