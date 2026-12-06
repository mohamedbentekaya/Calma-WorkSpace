import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors.js";

// PostgreSQL codes that come from our own database rules
// 23505 unique, 23P01 overlap, 23514 check/trigger, 23001 restrict (trigger)
const DB_RULE_CODES = ["23505", "23P01", "23514", "23001"];

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
    // Broken JSON sent by the client (thrown by express.json)
  if ((err as { type?: string }).type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  const code = (err as { code?: string }).code;
  if (code && DB_RULE_CODES.includes(code)) {
    // Fallback. Services can throw a nicer AppError before we get here.
    const message =
      code === "23505"
        ? "This record already exists"
        : (err as Error).message;
    return res.status(409).json({ error: message });
  }

  console.error(err);
  res.status(500).json({ error: "Server error" });
}