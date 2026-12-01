import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/withTransaction";
import type { CreateBookingInput } from "./booking.validation";

export interface BookingRow {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: "confirmed" | "cancelled";
    created_at: Date;
    updated_at: Date;
}

interface LockedEventRow {
    organizer_id: number;
    available_seats: number;
    price: string;
    has_started: boolean;
}

const createBooking = (userId: number, payload: CreateBookingInput): Promise<BookingRow> =>
    withTransaction(async (client) => {
        const { event_id, tickets_booked } = payload;

        const eventResult = await client.query<LockedEventRow>(
            `SELECT organizer_id, available_seats, price, date <= NOW() AS has_started
             FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id],
        );
        const event = eventResult.rows[0];
        if (!event) {
            throw new AppError(404, "Event not found");
        }
        if (event.organizer_id === userId) {
            throw new AppError(403, "You cannot book tickets for your own event");
        }
        if (event.has_started) {
            throw new AppError(400, "Cannot book tickets for an event that has already taken place");
        }
        if (event.available_seats < tickets_booked) {
            throw new AppError(400, "Insufficient available seats for this event");
        }

        await client.query(
            `UPDATE events SET available_seats = available_seats - $1 WHERE id = $2`,
            [tickets_booked, event_id],
        );

        const bookingResult = await client.query<BookingRow>(
            `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
             VALUES ($1, $2, $3, $3::integer * $4::numeric)
             RETURNING *`,
            [event_id, userId, tickets_booked, event.price],
        );
        return bookingResult.rows[0]!;
    });

export const BookingService = { createBooking };