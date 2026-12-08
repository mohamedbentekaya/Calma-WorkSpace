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

export const availabilityQuery = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isCalendarDate, { message: "Must be a valid calendar date" }),
  hour: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .refine(
      (hour) => Number.isInteger(hour) && hour >= 0 && hour <= 23,
      { message: "Hour must be an integer from 0 to 23" }
    ),
  duration_option_id: z.guid(),
});

export type MonitoringAvailabilityQuery = z.infer<typeof availabilityQuery>;
