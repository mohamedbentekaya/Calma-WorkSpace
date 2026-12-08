// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { AppError } from "../lib/errors.js";
import * as monitoringRoomModel from "../models/monitoring-room.model.js";
import type { MonitoringAvailabilityQuery } from "../schemas/monitoring-room.schema.js";

export async function listRooms() {
  return monitoringRoomModel.findRoomsWithOccupancy(pool);
}

export async function getRoom(id: string) {
  const room = await monitoringRoomModel.findActiveRoomById(pool, id);
  if (!room) throw new AppError(404, "Room not found");

  const durationOptions = await monitoringRoomModel.findActiveDurationOptions(
    pool,
    room.id
  );

  return {
    ...room,
    duration_options: durationOptions,
  };
}

export async function getAvailability(
  roomId: string,
  query: MonitoringAvailabilityQuery
) {
  const room = await monitoringRoomModel.findActiveRoomById(pool, roomId);
  if (!room) throw new AppError(404, "Room not found");

  const durationOption = await monitoringRoomModel.findActiveDurationOption(
    pool,
    room.id,
    query.duration_option_id
  );
  if (!durationOption) throw new AppError(404, "Duration option not found");

  const timeRange = await monitoringRoomModel.findAvailabilityTimeRange(
    pool,
    query.date,
    query.hour,
    durationOption.duration_minutes
  );
  const chairs = await monitoringRoomModel.findRoomChairs(
    pool,
    room.id,
    timeRange.start_time,
    timeRange.end_time
  );

  return {
    room_id: room.id,
    date: query.date,
    hour: query.hour,
    duration_option_id: durationOption.id,
    duration_minutes: durationOption.duration_minutes,
    start_time: timeRange.start_time,
    end_time: timeRange.end_time,
    chairs,
  };
}
