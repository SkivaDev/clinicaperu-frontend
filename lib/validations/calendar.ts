import z from "zod";

export const CalendarView = {
  DAY: "day",
  WEEK: "week",
  MONTH: "month",
} as const;

export const CalendarScope = {
  DOCTOR: "doctor",
  PATIENT: "patient",
} as const;

export const getCalendarQuerySchema = z.object({
  start: z.string().min(1, "Fecha de inicio requerida"),
  view: z.nativeEnum(CalendarView as unknown as any),
  scope: z.nativeEnum(CalendarScope as unknown as any).optional(),
  doctorId: z.string().uuid().optional(),
  clinicId: z.string().uuid().optional(),
  includeUnavailable: z.boolean().optional(),
});

export type GetCalendarQuery = z.infer<typeof getCalendarQuerySchema>;


