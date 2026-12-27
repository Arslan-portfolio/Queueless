
import express from "express";

import {
  generateToken,
  getMyTokens,
  getTokenStatus,
  cancelToken
} from "../controllers/tokenController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Generate New Token
router.post("/generate", protect, generateToken);

// Get My Tokens
router.get("/my-tokens", protect, getMyTokens);

// Get Specific Token Status
router.get("/status/:id", protect, getTokenStatus);

// Cancel Customer Token
router.put("/cancel/:id", protect, cancelToken);

export default router;
