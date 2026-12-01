import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { idParamSchema } from "../../utils/commonSchemas";
import { EventController } from "./event.controller";
import { createEventSchema, getEventsSchema } from "./event.validation";

const router = Router();

router.post("/", auth("organizer"), validateRequest(createEventSchema), EventController.createEvent);
router.get("/", validateRequest(getEventsSchema), EventController.getEvents);
router.get("/:id", validateRequest(idParamSchema), EventController.getEventById);

export const EventRoutes = router;