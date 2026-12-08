// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { AppError } from "../lib/errors.js";
import * as customerAvailabilityModel from "../models/customer-availability.model.js";
import type { CustomerAvailabilityQuery } from "../schemas/customer-availability.schema.js";

export async function getAvailability(
  roomId: string,
  query: CustomerAvailabilityQuery
) {
  const room = await customerAvailabilityModel.findActiveRoom(pool, roomId);
  if (!room) throw new AppError(404, "Room not found");

  const durationOption = await customerAvailabilityModel.findActiveDurationOption(
    pool,
    room.id,
    query.duration_option_id
  );
  if (!durationOption) throw new AppError(404, "Duration option not found");

  const timeRange = await customerAvailabilityModel.findAvailabilityTimeRange(
    pool,
    query.date,
    query.hour,
    durationOption.duration_minutes
  );
  const chairs = await customerAvailabilityModel.findRoomChairs(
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
