// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import * as customerReservationController from "../controllers/customer-reservation.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";
import { createReservationBody } from "../schemas/customer-reservation.schema.js";

const router = Router();

router.get("/", customerReservationController.list);
router.post(
  "/",
  validate({ body: createReservationBody }),
  customerReservationController.create
);
router.patch(
  "/:id/cancel",
  validate({ params: idParams }),
  customerReservationController.cancel
);

export default router;
