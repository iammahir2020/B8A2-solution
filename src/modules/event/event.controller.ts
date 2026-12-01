import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { EventService } from "./event.service";
import type { GetEventsQuery } from "./event.validation";

const createEvent = async (req: Request, res: Response): Promise<void> => {
    const event = await EventService.createEvent(req.user!.id, req.body);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Event created successfully",
        data: event,
    });
};

const getEvents = async (req: Request, res: Response): Promise<void> => {
    const { search } = req.query as GetEventsQuery;
    const events = await EventService.getEvents(search);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Events retrieved successfully",
        data: events,
    });
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
    const event = await EventService.getEventById(Number(req.params.id));
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Event retrieved successfully",
        data: event,
    });
};

export const EventController = { createEvent, getEvents, getEventById };