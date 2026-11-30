import { Router } from "express";
import { HealthRoutes } from "../modules/health/health.route";

const router = Router();

// Register each feature module's router here.
const moduleRoutes: { path: string; route: Router }[] = [
  { path: "/health", route: HealthRoutes },
];

for (const { path, route } of moduleRoutes) {
  router.use(path, route);
}

export default router;
