// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";
import {
  createRoomBody,
  dimensionsBody,
  listRoomsQuery,
  roomStatusBody,
  updateRoomBody,
} from "../schemas/room.schema.js";
import * as roomController from "../controllers/room.controller.js";
import { roomEquipmentBody } from "../schemas/equipment.schema.js";
import * as equipmentController from "../controllers/equipment.controller.js";

const router = Router();

router.get("/", validate({ query: listRoomsQuery }), roomController.list);
router.get("/:id", validate({ params: idParams }), roomController.getOne);
router.post("/", validate({ body: createRoomBody }), roomController.create);
router.patch(
  "/:id",
  validate({ params: idParams, body: updateRoomBody }),
  roomController.update
);
router.patch(
  "/:id/status",
  validate({ params: idParams, body: roomStatusBody }),
  roomController.setStatus
);
router.patch(
  "/:id/dimensions",
  validate({ params: idParams, body: dimensionsBody }),
  roomController.changeDimensions
);
router.get(
  "/:id/equipment",
  validate({ params: idParams }),
  equipmentController.listRoomEquipment
);
router.put(
  "/:id/equipment",
  validate({ params: idParams, body: roomEquipmentBody }),
  equipmentController.replaceRoomEquipment
);
export default router;
