import { Router } from "express";
import { HealthRoutes } from "../modules/health/health.route";
import { AuthRoutes } from "../modules/auth/auth.route";
import { EventRoutes } from "../modules/event/event.route";
import { BookingRoutes } from "../modules/booking/booking.route";

const router = Router();

const moduleRoutes: { path: string; route: Router }[] = [
  { path: "/health", route: HealthRoutes },
  { path: "/auth", route: AuthRoutes },
  { path: "/events", route: EventRoutes },
  { path: "/bookings", route: BookingRoutes },
];

for (const { path, route } of moduleRoutes) {
  router.use(path, route);
}

export default router;
