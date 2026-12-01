import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { idParamSchema } from "../../utils/commonSchemas";
import { BookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post("/", auth("attendee", "organizer"), validateRequest(createBookingSchema), BookingController.createBooking);
router.get("/", auth(), BookingController.getMyBookings);
router.patch("/:id/cancel", auth(), validateRequest(idParamSchema), BookingController.cancelBooking);

export const BookingRoutes = router;