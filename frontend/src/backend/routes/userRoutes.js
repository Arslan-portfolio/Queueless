
import express from "express";

import {
  getAllUsers,
  searchUsers,
  updateUserRole,
  deleteUser
} from "../controllers/userController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin login required
router.use(protect, adminOnly);

// Get All Users
router.get("/", getAllUsers);

// Search Users
router.get("/search", searchUsers);

// Update User Role
router.put("/:id/role", updateUserRole);

// Delete User
router.delete("/:id", deleteUser);

export default router;
