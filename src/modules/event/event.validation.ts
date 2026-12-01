import { z } from "zod";
import { idParamSchema } from "../../utils/commonSchemas";

const typeError = (field: string, type: string) => ({
    error: (issue: { input?: unknown }) =>
        issue.input === undefined ? `${field} is required` : `${field} must be a ${type}`,
});

const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;

export const eventFields = {
    title: z
        .string(typeError("title", "string"))
        .trim()
        .min(1, "title cannot be empty")
        .max(200, "title must be at most 200 characters"),
    description: z
        .string(typeError("description", "string"))
        .trim()
        .min(1, "description cannot be empty"),
    category: z
        .string(typeError("category", "string"))
        .trim()
        .min(1, "category cannot be empty")
        .max(50, "category must be at most 50 characters"),
    date: z.iso.datetime({
        offset: true,
        error: "date must be a valid ISO 8601 date-time, e.g. 2026-12-10T10:00:00.000Z",
    }),
    location: z
        .string(typeError("location", "string"))
        .trim()
        .min(1, "location cannot be empty")
        .max(255, "location must be at most 255 characters"),
    total_seats: z
        .number(typeError("total_seats", "number"))
        .int("total_seats must be a whole number")
        .positive("total_seats must be greater than 0")
        .max(1_000_000, "total_seats must be at most 1,000,000"),
    price: z
        .number(typeError("price", "number"))
        .min(0, "price must be 0 or greater")
        .max(99_999_999.99, "price is too large")
        .refine(hasAtMostTwoDecimals, "price can have at most 2 decimal places"),
};

export const createEventSchema = z.object({
    body: z.object(eventFields),
});

export const getEventsSchema = z.object({
    query: z.object({
        search: z
            .string("search must be a single string")
            .trim()
            .max(200, "search must be at most 200 characters")
            .optional(),
    }),
});

export const updateEventSchema = z.object({
    params: idParamSchema.shape.params,
    body: z
        .object(eventFields)
        .partial()
        .refine((body) => Object.keys(body).length > 0, "Provide at least one field to update"),
});


export type CreateEventInput = z.infer<typeof createEventSchema>["body"];
export type GetEventsQuery = z.infer<typeof getEventsSchema>["query"];
export type UpdateEventInput = z.infer<typeof updateEventSchema>["body"];