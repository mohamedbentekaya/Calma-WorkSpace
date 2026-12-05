import express from "express"; 
import cors from "cors";
import { env } from "./config/env.js";
import { pool } from "./db/pool.js";

const app = express(); 

app.use(cors({ origin: env.frontendUrl, credentials: true }));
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

app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});