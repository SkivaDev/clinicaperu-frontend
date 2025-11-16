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

// Crear enums para zod
const CalendarViewEnum = z.enum(["day", "week", "month"]);
const CalendarScopeEnum = z.enum(["doctor", "patient"]);

export const getCalendarQuerySchema = z.object({
  start: z.string().min(1, "Fecha de inicio requerida"),
  view: CalendarViewEnum,
  scope: CalendarScopeEnum.optional(),
  doctorId: z.string().uuid().optional(),
  clinicId: z.string().uuid().optional(),
  includeUnavailable: z.boolean().optional(),
});

export type GetCalendarQuery = z.infer<typeof getCalendarQuerySchema>;


