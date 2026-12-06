import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";
import { auth } from "./lib/auth.js";
import { requireAuth, requireRole } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import managerRouter from "./routes/manager.js";
import paymentRouter from "./routes/payment.js";
import customerRouter from "./routes/customer.js";
import monitoringRouter from "./routes/monitoring.js";

const app = express();

app.use(cors({ origin: env.frontendUrl, credentials: true }));

// Better Auth must come BEFORE express.json()
app.all("/api/auth/*splat", toNodeHandler(auth)); // Express v5
// If you have Express v4, use this line instead:
// app.all("/api/auth/*", toNodeHandler(auth));

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Calma WorkSpace API is running" });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database check failed:", error);
    res.status(500).json({ status: "error", database: "not connected" });
  }
});

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ user: res.locals.user });
});

app.use("/api/manager", requireAuth, requireRole("manager"), managerRouter);
app.use("/api/payment", requireAuth, requireRole("payment_agent"), paymentRouter);
app.use("/api/customer", requireAuth, requireRole("customer"), customerRouter);
app.use("/api/monitoring", requireAuth, requireRole("monitoring_agent"), monitoringRouter);

// Must be the LAST middleware, after all routes
app.use(errorHandler);
app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});