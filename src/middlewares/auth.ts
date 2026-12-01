import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index";
import { isUserRole, type UserRole } from "../types/auth";
import { AppError } from "../utils/AppError";

const BEARER_PREFIX = /^Bearer\s+/i;

export const auth =
    (...allowedRoles: UserRole[]) =>
        (req: Request, _res: Response, next: NextFunction): void => {
            const header = req.headers.authorization?.trim();
            const token = header?.replace(BEARER_PREFIX, "").trim();

            if (!token) {
                throw new AppError(401, "Authentication token is missing");
            }

            let decoded: string | JwtPayload;
            try {
                decoded = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
            } catch {
                throw new AppError(401, "Invalid or expired token");
            }

            if (typeof decoded === "string" || typeof decoded.id !== "number" || !isUserRole(decoded.role)) {
                throw new AppError(401, "Invalid token payload");
            }

            req.user = { id: decoded.id, role: decoded.role };

            if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
                throw new AppError(403, "You do not have permission to perform this action");
            }

            next();
        };