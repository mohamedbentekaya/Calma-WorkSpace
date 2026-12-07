import { z } from "zod";
import { idParams } from "./common.schema.js";

function isCalendarDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12) return false;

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
  ][month - 1];

  return day >= 1 && day <= daysInMonth;
}

export const paymentReservationQuery = z.strictObject({
  customer_name: z.string().trim().min(1).max(100).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isCalendarDate, "Date must be a real calendar date")
    .optional(),
});

export const paymentReservationParams = idParams;

export const paymentReservationPaymentBody = z.strictObject({
  payment_status: z.enum(["paid", "unpaid"]),
});

export type PaymentReservationQuery = z.infer<typeof paymentReservationQuery>;
export type PaymentReservationParams = z.infer<
  typeof paymentReservationParams
>;
export type PaymentReservationPaymentBody = z.infer<
  typeof paymentReservationPaymentBody
>;
