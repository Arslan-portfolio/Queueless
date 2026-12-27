
import express from "express";

import {
  getQueue,
  serveNext,
  completeToken,
  getQueueHistory
} from "../controllers/queueController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// All routes require Admin login
router.use(protect, adminOnly);

// Get Active Queue
router.get("/", getQueue);

// Serve Next Customer
router.put("/serve-next", serveNext);

// Complete Customer
router.put("/complete/:id", completeToken);

// Get Queue History
router.get("/history", getQueueHistory);

export default router;
