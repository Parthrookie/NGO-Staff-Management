
import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";
import idempotencyMiddleware from "../middleware/idempotencyMiddleware.js";

import {
  createShiftController,
  getShiftsController,
  getShiftByIdController,
  updateShiftController,
  deleteShiftController,
} from "../controllers/shiftController.js";

import {
  createShiftSchema,
  updateShiftSchema,
  getShiftsSchema,
  shiftIdSchema,
} from "../validators/shiftValidator.js";

const router = Router();

// All shift routes require authentication.
router.use(authMiddleware);

// Admin and managers can create shifts.
router.post(
  "/",
  roleMiddleware("ADMIN", "MANAGER"),
  validateMiddleware(createShiftSchema),
  idempotencyMiddleware,
  createShiftController
);

// Staff can view their own shifts; admins and managers can view all.
router.get(
  "/",
  validateMiddleware(getShiftsSchema),
  getShiftsController
);

router.get(
  "/:id",
  validateMiddleware(shiftIdSchema),
  getShiftByIdController
);

// Only admins and managers can update shifts.
router.patch(
  "/:id",
  roleMiddleware("ADMIN", "MANAGER"),
  validateMiddleware(updateShiftSchema),
  idempotencyMiddleware,
  updateShiftController
);

// Only admins and managers can delete shifts.
router.delete(
  "/:id",
  roleMiddleware("ADMIN", "MANAGER"),
  validateMiddleware(shiftIdSchema),
  idempotencyMiddleware,
  deleteShiftController
);

export default router;