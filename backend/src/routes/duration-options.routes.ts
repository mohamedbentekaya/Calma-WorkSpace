// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import { validate } from "../middleware/validate.js";
import {
  createDurationOptionBody,
  durationOptionIdParams,
  durationOptionStatusBody,
  roomIdParams,
  updateDurationOptionPriceBody,
} from "../schemas/duration-option.schema.js";
import * as durationOptionController from "../controllers/duration-option.controller.js";

const router = Router();

router.get("/rooms", durationOptionController.listActiveRooms);
router.get(
  "/rooms/:id/duration-options",
  validate({ params: roomIdParams }),
  durationOptionController.listRoomOptions
);
router.post(
  "/rooms/:id/duration-options",
  validate({ params: roomIdParams, body: createDurationOptionBody }),
  durationOptionController.createRoomOption
);
router.patch(
  "/duration-options/:id",
  validate({ params: durationOptionIdParams, body: updateDurationOptionPriceBody }),
  durationOptionController.updatePrice
);
router.patch(
  "/duration-options/:id/status",
  validate({ params: durationOptionIdParams, body: durationOptionStatusBody }),
  durationOptionController.setStatus
);

export default router;
