// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import * as customerRoomController from "../controllers/customer-room.controller.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.schema.js";

const router = Router();

router.get("/", customerRoomController.list);
router.get("/:id", validate({ params: idParams }), customerRoomController.getOne);

export default router;
