import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { HealthService } from "./health.service";

// Controller layer: reads the request, calls the service, shapes the response.
const getHealth = async (_req: Request, res: Response): Promise<void> => {
  const data = HealthService.getHealth();
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Server is healthy",
    data,
  });
};

export const HealthController = { getHealth };
