// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import type { CustomerAvailabilityQuery } from "../schemas/customer-availability.schema.js";
import * as customerAvailabilityService from "../services/customer-availability.service.js";

export async function getAvailability(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const query = res.locals.query as CustomerAvailabilityQuery;
  res.json(await customerAvailabilityService.getAvailability(id, query));
}
