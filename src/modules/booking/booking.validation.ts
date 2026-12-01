import { z } from "zod";

const typeError = (field: string, type: string) => ({
    error: (issue: { input?: unknown }) =>
        issue.input === undefined ? `${field} is required` : `${field} must be a ${type}`,
});

export const createBookingSchema = z.object({
    body: z.object({
        event_id: z
            .number(typeError("event_id", "number"))
            .int("event_id must be an integer")
            .positive("event_id must be a positive integer"),
        tickets_booked: z
            .number(typeError("tickets_booked", "number"))
            .int("tickets_booked must be a whole number")
            .min(1, "tickets_booked must be at least 1")
            .max(1_000_000, "tickets_booked must be at most 1,000,000"),
    }),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>["body"];