import { z } from "zod";

// ?is_active=true or ?is_active=false (optional). Becomes a real boolean.
export const listRoomsQuery = z.object({
  is_active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const createRoomBody = z.object({
  name: z.string().trim().min(1).max(100),
  room_type: z.string().trim().min(1).max(50),
  description: z.string().trim().max(1000).optional(),
  rows_count: z.number().int().min(1).max(20),
  chairs_per_row: z.number().int().min(1).max(20),
});

// strict: rows_count / chairs_per_row are rejected here (dimension change is S-2)
export const updateRoomBody = z
  .strictObject({
    name: z.string().trim().min(1).max(100).optional(),
    room_type: z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(1000).optional(),
  })
  .refine((b) => Object.keys(b).length > 0, {
    message: "Send at least one field to update",
  });

export const roomStatusBody = z.object({ is_active: z.boolean() });

// Same limits as createRoomBody. strictObject: extra fields give 400.
export const dimensionsBody = z.strictObject({
  rows_count: z.number().int().min(1).max(20),
  chairs_per_row: z.number().int().min(1).max(20),
});

export type ListRoomsQuery = z.infer<typeof listRoomsQuery>;
export type CreateRoomInput = z.infer<typeof createRoomBody>;
export type UpdateRoomInput = z.infer<typeof updateRoomBody>;
export type RoomStatusInput = z.infer<typeof roomStatusBody>;
export type DimensionsInput = z.infer<typeof dimensionsBody>;