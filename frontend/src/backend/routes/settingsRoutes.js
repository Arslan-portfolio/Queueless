
import express from "express";

import {
  getSettings,
  updateSettings
} from "../controllers/settingsController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin login required
router.use(protect, adminOnly);

// Get Queue Settings
router.get("/", getSettings);

// Update Queue Settings
router.put("/", updateSettings);

export default router;
