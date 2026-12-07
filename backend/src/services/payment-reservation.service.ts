// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import * as paymentReservationModel from "../models/payment-reservation.model.js";
import type { PaymentReservationQuery } from "../schemas/payment-reservation.schema.js";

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
