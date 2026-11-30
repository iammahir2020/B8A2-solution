import type { NextFunction, Request, Response } from "express";
import config from "../config";
import { AppError } from "../utils/AppError";

// Express 5 forwards rejected promises from async handlers here automatically,
// so no catchAsync wrapper is needed.
export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
    ...(config.nodeEnv === "development" && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
};
