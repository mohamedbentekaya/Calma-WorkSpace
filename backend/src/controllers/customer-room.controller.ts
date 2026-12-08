// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import * as customerRoomService from "../services/customer-room.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await customerRoomService.listCustomerRooms());
}

export async function getOne(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await customerRoomService.getCustomerRoom(id));
}
