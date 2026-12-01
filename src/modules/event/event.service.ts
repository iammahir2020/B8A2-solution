import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { withTransaction } from "../../utils/withTransaction";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";
export interface EventRow {
    id: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    location: string;
    total_seats: number;
    available_seats: number;
    price: string;
    organizer_id: number;
    created_at: Date;
    updated_at: Date;
}

interface EventWithOrganizerRow extends EventRow {
    organizer: { id: number; name: string; email: string };
}

const createEvent = async (organizerId: number, payload: CreateEventInput): Promise<EventRow> => {
    const result = await pool.query<EventRow>(
        `INSERT INTO events
            (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
         VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
         RETURNING *`,
        [
            payload.title,
            payload.description,
            payload.category,
            payload.date,
            payload.location,
            payload.total_seats,
            payload.price,
            organizerId,
        ],
    );
    return result.rows[0]!;
};

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

const getEvents = async (search?: string): Promise<EventRow[]> => {
    const pattern = search ? `%${escapeLike(search)}%` : null;
    const result = await pool.query<EventRow>(
        `SELECT * FROM events
         WHERE $1::text IS NULL OR title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC, id DESC`,
        [pattern],
    );
    return result.rows;
};

const getEventById = async (id: number) => {
    const result = await pool.query<EventWithOrganizerRow>(
        `SELECT e.*,
                json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
         FROM events e
         JOIN users u ON u.id = e.organizer_id
         WHERE e.id = $1`,
        [id],
    );
    const row = result.rows[0];
    if (!row) {
        throw new AppError(404, "Event not found");
    }

    const { created_at, updated_at, organizer, ...event } = row;
    return { ...event, organizer, created_at, updated_at };
};

const UPDATABLE_COLUMNS = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
] as const satisfies readonly (keyof UpdateEventInput)[];

const lockOwnedEvent = async (client: PoolClient, eventId: number, userId: number): Promise<void> => {
    const result = await client.query<{ organizer_id: number }>(
        `SELECT organizer_id FROM events WHERE id = $1 FOR UPDATE`,
        [eventId],
    );
    const event = result.rows[0];
    if (!event) {
        throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
        throw new AppError(403, "You can only modify your own events");
    }
};

const updateEvent = (eventId: number, userId: number, payload: UpdateEventInput): Promise<EventRow> =>
    withTransaction(async (client) => {
        await lockOwnedEvent(client, eventId, userId);

        const setClauses: string[] = [];
        const values: unknown[] = [];

        for (const column of UPDATABLE_COLUMNS) {
            const value = payload[column];
            if (value !== undefined) {
                values.push(value);
                setClauses.push(`${column} = $${values.length}`);
            }
        }

        if (payload.total_seats !== undefined) {
            const soldResult = await client.query<{ sold: number }>(
                `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
                 FROM bookings
                 WHERE event_id = $1 AND status = 'confirmed'`,
                [eventId],
            );
            const sold = soldResult.rows[0]!.sold;
            const availableSeats = payload.total_seats - sold;
            if (availableSeats < 0) {
                throw new AppError(400, `total_seats cannot be lower than the ${sold} tickets already sold`);
            }
            values.push(availableSeats);
            setClauses.push(`available_seats = $${values.length}`);
        }

        values.push(eventId);
        const result = await client.query<EventRow>(
            `UPDATE events SET ${setClauses.join(", ")} WHERE id = $${values.length} RETURNING *`,
            values,
        );
        return result.rows[0]!;
    });

const deleteEvent = (eventId: number, userId: number): Promise<void> =>
    withTransaction(async (client) => {
        await lockOwnedEvent(client, eventId, userId);

        const confirmed = await client.query(
            `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
            [eventId],
        );
        if (confirmed.rowCount) {
            throw new AppError(400, "Cannot delete an event that has confirmed bookings");
        }

        // Cancelled bookings of this event are removed by ON DELETE CASCADE
        await client.query(`DELETE FROM events WHERE id = $1`, [eventId]);
    });

export const EventService = { createEvent, getEvents, getEventById, updateEvent, deleteEvent };