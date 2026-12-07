// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useState } from "react";
import { getRoom } from "../../api/manager/room-equipment.api";
import { changeRoomDimensions } from "../../api/manager/room-dimensions.api";
import type { Room } from "../../types/room";

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export function useRoomDimensions(roomId: string) {
  const [room, setRoom] = useState<Room | null>(null);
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
        setRoom(await getRoom(roomId));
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

  async function saveDimensions(rows: number, perRow: number) {
    const result = await changeRoomDimensions(roomId, rows, perRow);
    await load(true);
    return result;
  }

  return { room, loading, error, reload, saveDimensions };
}
