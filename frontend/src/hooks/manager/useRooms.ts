// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useState } from "react";
import * as roomsApi from "../../api/manager/rooms.api";
import type { CreateRoomInput, Room, UpdateRoomInput } from "../../types/room";

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setError(null);
      setRooms(await roomsApi.getRooms());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Actions throw on error, so the component can show the message.
  async function addRoom(input: CreateRoomInput) {
    await roomsApi.createRoom(input);
    await reload();
  }

  async function editRoom(id: string, input: UpdateRoomInput) {
    await roomsApi.updateRoom(id, input);
    await reload();
  }

  async function changeStatus(id: string, isActive: boolean) {
    await roomsApi.setRoomStatus(id, isActive);
    await reload();
  }

  return { rooms, loading, error, reload, addRoom, editRoom, changeStatus };
}