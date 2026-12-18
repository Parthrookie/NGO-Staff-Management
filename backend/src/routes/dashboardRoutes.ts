import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getDashboardSummaryController,
} from "../controllers/dashboardController.js";

const router = Router();

router.use(authMiddleware);

// Dashboard summary is available to all authenticated users.
router.get(
  "/summary",
  roleMiddleware("ADMIN", "MANAGER", "STAFF"),
  getDashboardSummaryController
);

export default router;