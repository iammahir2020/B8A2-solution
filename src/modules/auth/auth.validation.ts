import { z } from "zod";
import { USER_ROLES } from "../../types/auth";

const emailField = z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email("Invalid email address"));

export const signupSchema = z.object({
    body: z.object({
        name: z
            .string({ error: "Name is required" })
            .trim()
            .min(1, "Name is required")
            .max(100, "Name must be at most 100 characters"),
        email: emailField,
        password: z
            .string({ error: "Password is required" })
            .min(6, "Password must be at least 6 characters")
            .max(72, "Password must be at most 72 characters"),
        role: z
            .enum(USER_ROLES, { error: "Role must be either attendee or organizer" })
            .default("attendee"),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: emailField,
        password: z.string({ error: "Password is required" }).min(1, "Password is required"),
    }),
});

export type SignupInput = z.infer<typeof signupSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];