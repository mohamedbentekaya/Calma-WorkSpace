import { Router } from "express";
import customerRoomsRoutes from "./customer-rooms.routes.js";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "customer" });
});

router.use("/rooms", customerRoomsRoutes);

export default router;