import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { BookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response): Promise<void> => {
    const booking = await BookingService.createBooking(req.user!.id, req.body);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Tickets booked successfully",
        data: booking,
    });
};

export const BookingController = { createBooking };