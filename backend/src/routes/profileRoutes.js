import { Router } from "express";
import profileController from "../controllers/profileController.js";

const router = Router();

// profile routes
router.post("/", profileController.createProfile);
router.get("/", profileController.getProfiles);
router.patch("/:id", profileController.updateProfile);

export default router;
