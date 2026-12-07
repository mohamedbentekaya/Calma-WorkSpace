// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useRef, useState } from "react";
import * as durationOptionsApi from "../../api/payment/duration-options.api";
import type {
  CreateDurationOptionInput,
  DurationOption,
  PaymentRoom,
} from "../../types/duration-option";

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export function useDurationOptions() {
  const [rooms, setRooms] = useState<PaymentRoom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [options, setOptions] = useState<DurationOption[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const selectedRoomIdRef = useRef("");
  const optionsRequestId = useRef(0);

  const loadRooms = useCallback(async (throwOnError = false) => {
    setRoomsLoading(true);
    setError(null);
    try {
      const data = await durationOptionsApi.getPaymentRooms();
      setRooms(data);
      const nextRoomId = data.some((room) => room.id === selectedRoomIdRef.current)
        ? selectedRoomIdRef.current
        : (data[0]?.id ?? "");
      selectedRoomIdRef.current = nextRoomId;
      setSelectedRoomId(nextRoomId);
      setOptionsLoading(Boolean(nextRoomId));
      if (!nextRoomId) setOptions([]);
    } catch (err) {
      setError(getErrorMessage(err));
      if (throwOnError) throw err;
    } finally {
      setRoomsLoading(false);
    }
  }, []);

  const loadOptions = useCallback(async (throwOnError = false) => {
    const roomId = selectedRoomId;
    if (!roomId || roomId !== selectedRoomIdRef.current) {
      if (!roomId) {
        setOptions([]);
        setOptionsLoading(false);
      }
      return;
    }

    const requestId = ++optionsRequestId.current;
    setOptionsLoading(true);
    setError(null);
    try {
      const data = await durationOptionsApi.getRoomDurationOptions(roomId);
      if (
        requestId === optionsRequestId.current &&
        roomId === selectedRoomIdRef.current
      ) {
        setOptions(data);
      }
    } catch (err) {
      if (
        requestId === optionsRequestId.current &&
        roomId === selectedRoomIdRef.current
      ) {
        setError(getErrorMessage(err));
        setOptions([]);
      }
      if (throwOnError) throw err;
    } finally {
      if (
        requestId === optionsRequestId.current &&
        roomId === selectedRoomIdRef.current
      ) {
        setOptionsLoading(false);
      }
    }
  }, [selectedRoomId]);

  const reload = useCallback(async () => {
    if (rooms.length === 0) {
      await loadRooms();
      return;
    }
    await loadOptions();
  }, [loadOptions, loadRooms, rooms.length]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    void loadOptions();
    return () => {
      optionsRequestId.current += 1;
    };
  }, [loadOptions]);

  function selectRoom(roomId: string) {
    optionsRequestId.current += 1;
    selectedRoomIdRef.current = roomId;
    setSelectedRoomId(roomId);
    setOptions([]);
    setOptionsLoading(Boolean(roomId));
    setError(null);
  }

  async function addOption(input: CreateDurationOptionInput) {
    await durationOptionsApi.createDurationOption(selectedRoomId, input);
    await loadOptions(true);
  }

  async function changePrice(id: string, pricePerChair: string) {
    await durationOptionsApi.changeDurationOptionPrice(id, pricePerChair);
    await loadOptions(true);
  }

  async function changeStatus(id: string, isActive: boolean) {
    await durationOptionsApi.setDurationOptionStatus(id, isActive);
    await loadOptions(true);
  }

  return {
    rooms,
    selectedRoomId,
    selectRoom,
    options,
    loading: roomsLoading || optionsLoading,
    error,
    reload,
    addOption,
    changePrice,
    changeStatus,
  };
}
