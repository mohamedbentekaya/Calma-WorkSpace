// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import * as paymentReservationService from "../services/payment-reservation.service.js";
import type {
  PaymentReservationParams,
  PaymentReservationPaymentBody,
  PaymentReservationQuery,
} from "../schemas/payment-reservation.schema.js";

export async function listReservations(_req: Request, res: Response) {
  const query = res.locals.query as PaymentReservationQuery;
  res.json(await paymentReservationService.listReservations(query));
}

export async function setReservationPaymentStatus(
  _req: Request,
  res: Response
) {
  const params = res.locals.params as PaymentReservationParams;
  const body = res.locals.body as PaymentReservationPaymentBody;
  res.json(
    await paymentReservationService.setReservationPaymentStatus(
      params.id,
      body
    )
  );
}
