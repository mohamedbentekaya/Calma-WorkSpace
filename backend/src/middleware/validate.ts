import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../lib/errors.js";

type Schemas = { params?: ZodType; query?: ZodType; body?: ZodType };

// Usage in a route: validate({ params: idParams, body: createRoomBody })
// Clean values are stored in res.locals.params / res.locals.query / res.locals.body.
export function validate(schemas: Schemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const problems: { field: string; message: string }[] = [];

    for (const part of ["params", "query", "body"] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (result.success) {
        res.locals[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          problems.push({
            field: issue.path.map(String).join(".") || part,
            message: issue.message,
          });
        }
      }
    }

    if (problems.length > 0) {
      return next(new AppError(400, "Validation failed", problems));
    }
    next();
  };
}