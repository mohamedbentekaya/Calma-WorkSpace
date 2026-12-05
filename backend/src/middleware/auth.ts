import type { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";

// Must be logged in. Puts the user in res.locals.user.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      res.status(401).json({ error: "Not logged in" });
      return;
    }

    res.locals.user = session.user;
    next();
  } catch (err) {
    next(err);
  }
}

// Must have one of the roles. Use AFTER requireAuth.
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user;

    if (!user) {
      res.status(401).json({ error: "Not logged in" });
      return;
    }

    if (!roles.includes(user.role)) {
      res.status(403).json({ error: "Not allowed for your role" });
      return;
    }

    next();
  };
}