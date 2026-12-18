import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import { getStaffController } from "../controllers/staffController.js";

const router = Router();

// All staff routes require authentication.
router.use(authMiddleware);

// Only admins and managers can view the staff directory.
router.get(
  "/",
  roleMiddleware("ADMIN", "MANAGER"),
  getStaffController
);

export default router;