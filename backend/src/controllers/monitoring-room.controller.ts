// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import type { MonitoringAvailabilityQuery } from "../schemas/monitoring-room.schema.js";
import * as monitoringRoomService from "../services/monitoring-room.service.js";

export async function listRooms(_req: Request, res: Response) {
  res.json(await monitoringRoomService.listRooms());
}

export async function getRoom(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await monitoringRoomService.getRoom(id));
}

export async function getAvailability(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const query = res.locals.query as MonitoringAvailabilityQuery;
  res.json(await monitoringRoomService.getAvailability(id, query));
}
