// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import * as durationOptionService from "../services/duration-option.service.js";
import type {
  CreateDurationOptionInput,
  DurationOptionStatusInput,
  UpdateDurationOptionPriceInput,
} from "../schemas/duration-option.schema.js";

export async function listActiveRooms(_req: Request, res: Response) {
  res.json(await durationOptionService.listActiveRooms());
}

export async function listRoomOptions(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await durationOptionService.listRoomDurationOptions(id));
}

export async function createRoomOption(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as CreateDurationOptionInput;
  res.status(201).json(await durationOptionService.createRoomDurationOption(id, body));
}

export async function updatePrice(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as UpdateDurationOptionPriceInput;
  res.json(await durationOptionService.updateDurationOptionPrice(id, body));
}

export async function setStatus(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as DurationOptionStatusInput;
  res.json(await durationOptionService.setDurationOptionStatus(id, body.is_active));
}
