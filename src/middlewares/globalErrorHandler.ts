import type { NextFunction, Request, Response } from "express";
import { AppError, type ErrorDetail } from "../utils/AppError";

const PG_ERRORS: Record<string, { statusCode: number; message: string }> = {
  "23505": { statusCode: 409, message: "Resource already exists" }, // unique_violation
  "23503": { statusCode: 400, message: "Referenced resource does not exist" }, // foreign_key_violation
  "23514": { statusCode: 400, message: "Value violates a data constraint" }, // check_violation
  "23502": { statusCode: 400, message: "A required field is missing" }, // not_null_violation
  "22P02": { statusCode: 400, message: "Invalid input value" }, // invalid_text_representation
};

const hasStringProp = <K extends string>(
  value: unknown,
  key: K,
): value is Record<K, string> =>
  typeof value === "object" &&
  value !== null &&
  key in value &&
  typeof (value as Record<K, unknown>)[key] === "string";

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode = 500;
  let message = "Internal server error";
  let errors: ErrorDetail[] | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (hasStringProp(err, "code") && PG_ERRORS[err.code]) {
    const mapped = PG_ERRORS[err.code]!;
    statusCode = mapped.statusCode;
    message = mapped.message;
  } else if (hasStringProp(err, "type") && err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};