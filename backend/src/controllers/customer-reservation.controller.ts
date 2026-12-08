// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import type { CreateReservationInput } from "../schemas/customer-reservation.schema.js";
import * as customerReservationService from "../services/customer-reservation.service.js";

export async function create(_req: Request, res: Response) {
  const body = res.locals.body as CreateReservationInput;
  const customerId: string = res.locals.user.id;
  res.status(201).json(
    await customerReservationService.createReservation(customerId, body)
  );
}

export async function list(_req: Request, res: Response) {
  const customerId: string = res.locals.user.id;
  res.json(await customerReservationService.listMyReservations(customerId));
}

export async function cancel(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const customerId: string = res.locals.user.id;
  res.json(await customerReservationService.cancelMyReservation(customerId, id));
}
