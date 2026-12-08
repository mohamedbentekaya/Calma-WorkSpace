import { Router } from "express";
import monitoringRoomsRoutes from "./monitoring-rooms.routes.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "monitoring" });
});

router.use("/rooms", monitoringRoomsRoutes);

export default router;