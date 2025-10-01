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