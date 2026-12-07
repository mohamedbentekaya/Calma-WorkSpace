// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useState } from "react";
import { getEquipment } from "../../api/manager/equipment.api";
import * as roomEquipmentApi from "../../api/manager/room-equipment.api";
import type { Equipment } from "../../types/equipment";
import type { Room } from "../../types/room";

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export function useRoomEquipment(roomId: string) {
  const [room, setRoom] = useState<Room | null>(null);
  const [allEquipment, setAllEquipment] = useState<Equipment[]>([]);
  const [linkedIds, setLinkedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (throwOnError = false) => {
      if (!roomId) {
        const missingRoomError = new Error("Room not found");
        setError(missingRoomError.message);
        setLoading(false);
        if (throwOnError) throw missingRoomError;
        return;
      }

      try {
        setError(null);
        const [roomData, equipmentData, linkedEquipment] = await Promise.all([
          roomEquipmentApi.getRoom(roomId),
          getEquipment(),
          roomEquipmentApi.getRoomEquipment(roomId),
        ]);
        setRoom(roomData);
        setAllEquipment(equipmentData);
        setLinkedIds(linkedEquipment.map((item) => item.id));
      } catch (err) {
        setError(getErrorMessage(err));
        if (throwOnError) throw err;
      } finally {
        setLoading(false);
      }
    },
    [roomId],
  );

  const reload = useCallback(() => load(), [load]);

  useEffect(() => {
    setLoading(true);
    void reload();
  }, [reload]);

  async function saveEquipment(ids: string[]) {
    await roomEquipmentApi.setRoomEquipment(roomId, ids);
    await load(true);
  }

  return { room, allEquipment, linkedIds, loading, error, reload, saveEquipment };
}
