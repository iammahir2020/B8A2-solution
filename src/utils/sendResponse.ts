import type { Response } from "express";

interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}

export const sendResponse = <T>(
  res: Response,
  payload: ApiResponse<T>,
): void => {
  const { statusCode, ...body } = payload;
  res.status(statusCode).json(body);
};
