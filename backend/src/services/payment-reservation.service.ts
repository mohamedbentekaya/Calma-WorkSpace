// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { AppError } from "../lib/errors.js";
import * as paymentReservationModel from "../models/payment-reservation.model.js";
import type {
  PaymentReservationPaymentBody,
  PaymentReservationQuery,
} from "../schemas/payment-reservation.schema.js";

export function listReservations(query: PaymentReservationQuery) {
  const escapedName = query.customer_name?.replace(/[\\%_]/g, "\\$&");
  const customerNamePattern =
    escapedName === undefined ? null : `%${escapedName}%`;

  return paymentReservationModel.findReservations(
    pool,
    customerNamePattern,
    query.date
  );
}

export async function setReservationPaymentStatus(
  id: string,
  input: PaymentReservationPaymentBody
) {
  const reservation =
    await paymentReservationModel.setReservationPaymentStatus(
      pool,
      id,
      input.payment_status
    );
  if (!reservation) throw new AppError(404, "Reservation not found");
  return reservation;
}
