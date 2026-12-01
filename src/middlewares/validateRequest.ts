import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { AppError } from "../utils/AppError";

type ValidatedParts = { body?: unknown; query?: unknown };

export const validateRequest =
    (schema: z.ZodType) =>
        (req: Request, _res: Response, next: NextFunction): void => {
            const result = schema.safeParse({
                body: req.body,
                params: req.params,
                query: req.query,
            });

            if (!result.success) {
                const errors = result.error.issues.map((issue) => ({
                    field: issue.path.slice(1).map(String).join(".") || String(issue.path[0] ?? "request"),
                    message: issue.message,
                }));
                throw new AppError(400, "Validation Error", errors);
            }

            const data = result.data as ValidatedParts;

            if (data.body !== undefined) req.body = data.body;
            if (data.query !== undefined) {
                Object.defineProperty(req, "query", {
                    value: data.query,
                    writable: true,
                    configurable: true,
                    enumerable: true,
                });
            }

            next();
        };