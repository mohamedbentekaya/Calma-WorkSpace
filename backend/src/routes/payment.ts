import { Router } from "express";
import durationOptionsRoutes from "./duration-options.routes.js";
import paymentReservationsRoutes from "./payment-reservations.routes.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "payment" });
});

router.use(durationOptionsRoutes);
router.use(paymentReservationsRoutes);

export default router;