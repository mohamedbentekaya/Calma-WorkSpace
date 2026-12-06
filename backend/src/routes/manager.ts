import { Router } from "express";
import roomsRoutes from "./rooms.routes.js";
import equipmentRoutes from "./equipment.routes.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "manager" });
});

router.use("/rooms", roomsRoutes);
router.use("/equipment", equipmentRoutes);

export default router;