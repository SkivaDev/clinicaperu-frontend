export interface ScheduleConfig {
  slotGenerationWeeks: number;
  slotGenerationDays: number;
  maxSlotGenerationWeeks: number;
  minSlotGenerationWeeks: number;
  defaultSlotDurations: number[];
  maxSchedulesPerDay: number;
  clinicOpenTime: string;
  clinicCloseTime: string;
  clinicWorkingDays: number[];
}
