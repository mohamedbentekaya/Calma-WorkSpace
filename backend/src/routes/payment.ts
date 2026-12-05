import { Router } from "express";

const router = Router();

router.get("/ping", (req, res) => {
  res.json({ ok: true, area: "payment" });
});

export default router;