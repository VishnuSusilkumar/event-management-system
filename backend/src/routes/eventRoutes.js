import { Router } from "express";
import eventController from "../controllers/eventController.js";

const router = Router();

// event routes
router.post("/", eventController.createEvent);
router.get("/", eventController.getEvents);
router.get("/:id/logs", eventController.getEventLogs);
router.get("/:id", eventController.getEventById);
router.patch("/:id", eventController.updateEvent);

export default router;
