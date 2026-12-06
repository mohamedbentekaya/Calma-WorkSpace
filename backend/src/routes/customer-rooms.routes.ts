// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import * as customerRoomController from "../controllers/customer-room.controller.js";
import * as customerAvailabilityController from "../controllers/customer-availability.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";
import { availabilityQuery } from "../schemas/customer-availability.schema.js";

const router = Router();

router.get("/", customerRoomController.list);
router.get(
  "/:id/availability",
  validate({ params: idParams, query: availabilityQuery }),
  customerAvailabilityController.getAvailability
);
router.get("/:id", validate({ params: idParams }), customerRoomController.getOne);

export default router;
