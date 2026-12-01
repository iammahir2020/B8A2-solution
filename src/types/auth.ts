export const USER_ROLES = ["attendee", "organizer"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface AuthUser {
    id: number;
    role: UserRole;
}

export const isUserRole = (value: unknown): value is UserRole =>
    typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);