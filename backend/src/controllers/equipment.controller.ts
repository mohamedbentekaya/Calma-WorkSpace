// CONTROLLER = read the request, call the service, send the response.
// Clean (validated) values are in res.locals, set by validate().
import type { Request, Response } from "express";
import * as equipmentService from "../services/equipment.service.js";
import type {
  EquipmentNameInput,
  RoomEquipmentInput,
} from "../schemas/equipment.schema.js";

export async function list(_req: Request, res: Response) {
  res.json(await equipmentService.listEquipment());
}

export async function create(_req: Request, res: Response) {
  const body = res.locals.body as EquipmentNameInput;
  res.status(201).json(await equipmentService.createEquipment(body));
}

export async function update(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as EquipmentNameInput;
  res.json(await equipmentService.updateEquipment(id, body));
}

export async function remove(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await equipmentService.removeEquipment(id));
}

export async function listRoomEquipment(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  res.json(await equipmentService.listRoomEquipment(id));
}

export async function replaceRoomEquipment(_req: Request, res: Response) {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as RoomEquipmentInput;
  res.json(await equipmentService.replaceRoomEquipment(id, body));
}
