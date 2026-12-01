import { z } from "zod";

export const idParamSchema = z.object({
    params: z.object({
        id: z.coerce
            .number({ error: "id must be a number" })
            .int("id must be an integer")
            .positive("id must be a positive integer"),
    }),
});