import { z } from "zod";

// URL params like /rooms/:id. guid accepts every UUID shape (seed ids included).
export const idParams = z.object({ id: z.guid() });