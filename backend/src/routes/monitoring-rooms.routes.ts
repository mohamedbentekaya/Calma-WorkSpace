// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import * as monitoringRoomController from "../controllers/monitoring-room.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";
import { availabilityQuery } from "../schemas/monitoring-room.schema.js";

const router = Router();

router.get("/", monitoringRoomController.listRooms);
router.get(
  "/:id/availability",
  validate({ params: idParams, query: availabilityQuery }),
  monitoringRoomController.getAvailability
);
router.get(
  "/:id",
  validate({ params: idParams }),
  monitoringRoomController.getRoom
);

export default router;
