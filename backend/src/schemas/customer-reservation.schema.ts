import { z } from "zod";

function isCalendarDate(value: string) {
  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);

  if (year < 1 || month < 1 || month > 12 || day < 1) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

export const createReservationBody = z.strictObject({
  room_id: z.guid(),
  duration_option_id: z.guid(),
  purpose: z.enum([
    "personal_revision",
    "personal_work",
    "meeting",
    "group_training",
  ]),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isCalendarDate, { message: "Must be a valid calendar date" }),
  hour: z.number().int().min(0).max(23),
  chair_ids: z
    .array(z.guid())
    .min(1)
    // Group reservation: up to 50 chairs. All chairs belong to one room (the service checks it).
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Chair ids must be unique",
    }),
});

export type CreateReservationInput = z.infer<typeof createReservationBody>;
