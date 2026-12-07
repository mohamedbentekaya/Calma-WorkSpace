import { z } from "zod";

export const roomIdParams = z.object({ id: z.guid() });
export const durationOptionIdParams = z.object({ id: z.guid() });

const pricePerChair = z.string().regex(/^\d{1,7}(\.\d{1,3})?$/);

export const createDurationOptionBody = z.strictObject({
  duration_minutes: z.number().int().min(1).max(1440),
  price_per_chair: pricePerChair,
});

export const updateDurationOptionPriceBody = z.strictObject({
  price_per_chair: pricePerChair,
});

export const durationOptionStatusBody = z.strictObject({
  is_active: z.boolean(),
});

export type CreateDurationOptionInput = z.infer<typeof createDurationOptionBody>;
export type UpdateDurationOptionPriceInput = z.infer<
  typeof updateDurationOptionPriceBody
>;
export type DurationOptionStatusInput = z.infer<typeof durationOptionStatusBody>;
