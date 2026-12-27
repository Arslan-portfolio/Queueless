
import express from "express";

import { getDashboardStats } from "../controllers/dashboardController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin login required
router.use(protect, adminOnly);

// Get Dashboard Statistics
router.get("/stats", getDashboardStats);

export default router;
