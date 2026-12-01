import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { CreateEventInput } from "./event.validation";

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

export const EventService = { createEvent, getEvents, getEventById };