import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/index";
import type { UserRole } from "../../types/auth";
import { AppError } from "../../utils/AppError";
import type { LoginInput, SignupInput } from "./auth.validation";

interface PublicUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: Date;
    updated_at: Date;
}

interface UserWithPassword {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    password: string;
}

const signup = async (payload: SignupInput): Promise<PublicUser> => {
    const hashedPassword = await bcrypt.hash(payload.password, config.bcryptSaltRounds);

    try {
        const result = await pool.query<PublicUser>(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role, created_at, updated_at`,
            [payload.name, payload.email, hashedPassword, payload.role],
        );
        return result.rows[0]!;
    } catch (err) {
        if ((err as { code?: unknown }).code === "23505") {
            throw new AppError(409, "Email is already registered");
        }
        throw err;
    }
};

const login = async ({ email, password }: LoginInput) => {
    const result = await pool.query<UserWithPassword>(
        `SELECT id, name, email, role, password FROM users WHERE email = $1`,
        [email],
    );
    const user = result.rows[0];

    const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;
    if (!user || !passwordMatches) {
        throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
    });

    return {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
};

export const AuthService = { signup, login };