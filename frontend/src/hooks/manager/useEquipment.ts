// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useState } from "react";
import * as equipmentApi from "../../api/manager/equipment.api";
import type { Equipment } from "../../types/equipment";

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export function useEquipment() {
  const [data, setData] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (throwOnError = false) => {
    try {
      setError(null);
      setData(await equipmentApi.getEquipment());
    } catch (err) {
      setError(getErrorMessage(err));
      if (throwOnError) throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reload = useCallback(() => load(), [load]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function createEquipment(name: string) {
    await equipmentApi.createEquipment(name);
    await load(true);
  }

  async function renameEquipment(id: string, name: string) {
    await equipmentApi.renameEquipment(id, name);
    await load(true);
  }

  async function removeEquipment(id: string) {
    await equipmentApi.deleteEquipment(id);
    await load(true);
  }

  return { data, loading, error, reload, createEquipment, renameEquipment, removeEquipment };
}
