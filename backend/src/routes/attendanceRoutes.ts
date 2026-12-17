import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import idempotencyMiddleware from "../middleware/idempotencyMiddleware.js";

import {
  clockInSchema,
  clockOutSchema,
  attendanceHistorySchema,
  attendanceIdSchema,
} from "../validators/attendanceValidator.js";

import {
  clockInController,
  clockOutController,
  getAttendanceHistoryController,
  getAttendanceByIdController,
  exportMonthlyAttendanceController,
} from "../controllers/attendanceController.js";

const router = Router();

router.use(authMiddleware);

// Staff can clock in.
router.post(
  "/clock-in",
  idempotencyMiddleware,
  validateMiddleware(clockInSchema),
  clockInController
);

// Staff can clock out.
router.post(
  "/clock-out",
  idempotencyMiddleware,
  validateMiddleware(clockOutSchema),
  clockOutController
);

// Staff can view their own history.
// Admin and managers can view all staff history.
router.get(
  "/",
  validateMiddleware(attendanceHistorySchema),
  getAttendanceHistoryController
);

router.get(
  "/export/monthly",
  validateMiddleware(attendanceHistorySchema),
  exportMonthlyAttendanceController
);

// View an individual attendance record.
router.get(
  "/:id",
  validateMiddleware(attendanceIdSchema),
  getAttendanceByIdController
);

export default router;