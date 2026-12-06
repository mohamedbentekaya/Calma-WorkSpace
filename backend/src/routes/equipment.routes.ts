// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import * as equipmentController from "../controllers/equipment.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";
import { equipmentNameBody } from "../schemas/equipment.schema.js";

const router = Router();

router.get("/", equipmentController.list);
router.post(
  "/",
  validate({ body: equipmentNameBody }),
  equipmentController.create
);
router.patch(
  "/:id",
  validate({ params: idParams, body: equipmentNameBody }),
  equipmentController.update
);
router.delete(
  "/:id",
  validate({ params: idParams }),
  equipmentController.remove
);

export default router;
