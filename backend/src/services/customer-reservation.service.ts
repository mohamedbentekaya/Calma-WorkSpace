// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { withTransaction } from "../db/transaction.js";
import { AppError } from "../lib/errors.js";
import * as customerReservationModel from "../models/customer-reservation.model.js";
import type { CreateReservationInput } from "../schemas/customer-reservation.schema.js";

function getErrorCode(err: unknown) {
  return (err as { code?: string }).code;
}

export async function createReservation(
  customerId: string,
  input: CreateReservationInput
) {
  const room = await customerReservationModel.findActiveRoom(pool, input.room_id);
  if (!room) throw new AppError(404, "Room not found");

  const durationOption =
    await customerReservationModel.findActiveDurationOption(
      pool,
      input.duration_option_id,
      room.id
    );
  if (!durationOption) throw new AppError(404, "Duration option not found");

  const chairs = await customerReservationModel.findActiveChairsForRoom(
    pool,
    room.id,
    input.chair_ids
  );
  if (chairs.length !== input.chair_ids.length) {
    throw new AppError(404, "Chair not found in this room");
  }

  const times = await customerReservationModel.computeReservationTimes(
    pool,
    input.date,
    input.hour,
    durationOption.duration_minutes
  );
  if (!times.is_future) {
    throw new AppError(400, "Start time must be in the future");
  }

  try {
    return await withTransaction(async (client) => {
      const reservation = await customerReservationModel.insertReservation(
        client,
        {
          customer_id: customerId,
          room_id: room.id,
          duration_option_id: durationOption.id,
          purpose: input.purpose,
          start_time: times.start_time,
          end_time: times.end_time,
          duration_minutes: durationOption.duration_minutes,
          price_per_chair: durationOption.price_per_chair,
          chairs_count: input.chair_ids.length,
        }
      );

      for (const chair of chairs) {
        await customerReservationModel.insertReservationChair(
          client,
          reservation.id,
          chair.id,
          room.id
        );
      }

      return {
        id: reservation.id,
        room_id: reservation.room_id,
        duration_option_id: reservation.duration_option_id,
        purpose: reservation.purpose,
        status: reservation.status,
        payment_status: reservation.payment_status,
        start_time: reservation.start_time,
        end_time: reservation.end_time,
        duration_minutes: reservation.duration_minutes,
        price_per_chair: reservation.price_per_chair,
        chairs_count: reservation.chairs_count,
        total_amount: reservation.total_amount,
        created_at: reservation.created_at,
        chairs: chairs.map((chair) => ({
          id: chair.id,
          chair_number: chair.chair_number,
        })),
      };
    });
  } catch (err) {
    const code = getErrorCode(err);
    if (code === "23P01") {
      throw new AppError(
        409,
        "One or more chairs are already reserved for this time"
      );
    }
    if (code === "23514") {
      throw new AppError(409, (err as Error).message);
    }
    throw err;
  }
}

export async function listMyReservations(customerId: string) {
  return customerReservationModel.findReservationsByCustomer(pool, customerId);
}

export async function cancelMyReservation(customerId: string, id: string) {
  const reservation = await customerReservationModel.findReservationForCustomer(
    pool,
    id,
    customerId
  );
  if (!reservation) throw new AppError(404, "Reservation not found");
  if (reservation.status === "cancelled") {
    throw new AppError(409, "This reservation is already cancelled");
  }

  try {
    const cancelled = await customerReservationModel.cancelReservation(
      pool,
      id,
      customerId
    );
    if (!cancelled) throw new AppError(404, "Reservation not found");

    return {
      id: cancelled.id,
      status: cancelled.status,
      effective_status: "cancelled" as const,
      payment_status: cancelled.payment_status,
      cancelled_at: cancelled.cancelled_at,
    };
  } catch (err) {
    if (getErrorCode(err) === "23514") {
      throw new AppError(409, (err as Error).message);
    }
    throw err;
  }
}
