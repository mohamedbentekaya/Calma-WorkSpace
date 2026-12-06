import { z } from "zod";

export const equipmentNameBody = z.strictObject({
  name: z.string().trim().min(1).max(100),
});

export const roomEquipmentBody = z.strictObject({
  equipment_ids: z.array(z.guid()).max(50),
});

export type EquipmentNameInput = z.infer<typeof equipmentNameBody>;
export type RoomEquipmentInput = z.infer<typeof roomEquipmentBody>;
