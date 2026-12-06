import { Router } from "express";
import customerReservationsRoutes from "./customer-reservations.routes.js";
import customerRoomsRoutes from "./customer-rooms.routes.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "customer" });
});

router.use("/rooms", customerRoomsRoutes);
router.use("/reservations", customerReservationsRoutes);

export default router;