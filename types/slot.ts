import { Appointment } from "./appointment";
import { Schedule } from "./schedule";

enum SlotStatus {
    FREE = "FREE",
    HELD = "HELD",
    BOOKED = "BOOKED",
    BLOCKED = "BLOCKED"
  }
  

export interface Slot {
  id: string;
  scheduleId: string;
  startAt: Date;
  endAt: Date;
  status: SlotStatus;
  holdExpiresAt: Date | null;
  createdAt: Date;

  appointment?: Appointment;

  schedule?: Schedule;
}