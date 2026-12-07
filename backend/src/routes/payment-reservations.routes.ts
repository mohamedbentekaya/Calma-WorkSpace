// ROUTES = URL + validation + controller. Nothing else.
import { Router } from "express";
import { validate } from "../middleware/validate.js";
import {
  paymentReservationParams,
  paymentReservationPaymentBody,
  paymentReservationQuery,
} from "../schemas/payment-reservation.schema.js";
import * as paymentReservationController from "../controllers/payment-reservation.controller.js";

const router = Router();

router.get(
  "/reservations",
  validate({ query: paymentReservationQuery }),
  paymentReservationController.listReservations
);

router.patch(
  "/reservations/:id/payment",
  validate({
    params: paymentReservationParams,
    body: paymentReservationPaymentBody,
  }),
  paymentReservationController.setReservationPaymentStatus
);

export default router;
