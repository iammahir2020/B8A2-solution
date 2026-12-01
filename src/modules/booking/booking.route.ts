import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { BookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post("/", auth("attendee", "organizer"), validateRequest(createBookingSchema), BookingController.createBooking);

export const BookingRoutes = router;