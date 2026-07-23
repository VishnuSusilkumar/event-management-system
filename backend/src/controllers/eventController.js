import eventService from "../services/eventService.js";
import { MESSAGES } from "../constants/messages.js";

// create event
const createEvent = async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);

    res.status(201).json({
      success: true,
      message: MESSAGES.EVENT_CREATED,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// get events for a profile
const getEvents = async (req, res, next) => {
  try {
    const events = await eventService.getEventsByProfile(req.query.profileId);

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// get one event
const getEventById = async (req, res, next) => {
  try {
    const event = await eventService.getEventById(req.params.id);

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// update event
const updateEvent = async (req, res, next) => {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: MESSAGES.EVENT_UPDATED,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// get event history
const getEventLogs = async (req, res, next) => {
  try {
    const logs = await eventService.getEventLogs(req.params.id);

    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

const eventController = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  getEventLogs,
};

export default eventController;
