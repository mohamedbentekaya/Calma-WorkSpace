// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import * as roomService from "../services/room.service.js";
import type {
  CreateRoomInput,
  DimensionsInput,
  ListRoomsQuery,
  RoomStatusInput,
  UpdateRoomInput,
} from "../schemas/room.schema.js";

export async function list(_req: Request, res: Response) {
  const query = res.locals.query as ListRoomsQuery;
  res.json(await roomService.listRooms(query.is_active));
}

export async function getOne(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await roomService.getRoom(id));
}

export async function create(_req: Request, res: Response) {
  const body = res.locals.body as CreateRoomInput;
  res.status(201).json(await roomService.createRoom(body));
}

export async function update(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as UpdateRoomInput;
  res.json(await roomService.updateRoom(id, body));
}

export async function setStatus(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as RoomStatusInput;
  res.json(await roomService.setRoomStatus(id, body.is_active));
}

export async function changeDimensions(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as DimensionsInput;
  res.json(await roomService.changeRoomDimensions(id, body));
}