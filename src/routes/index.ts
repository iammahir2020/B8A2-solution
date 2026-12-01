import { Router } from "express";
import { HealthRoutes } from "../modules/health/health.route";
import { AuthRoutes } from "../modules/auth/auth.route";
import { EventRoutes } from "../modules/event/event.route";

const router = Router();

const moduleRoutes: { path: string; route: Router }[] = [
  { path: "/health", route: HealthRoutes },
  { path: "/auth", route: AuthRoutes },
  { path: "/events", route: EventRoutes },
];

for (const { path, route } of moduleRoutes) {
  router.use(path, route);
}

export default router;
