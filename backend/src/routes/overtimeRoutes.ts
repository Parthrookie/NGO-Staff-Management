import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import { overtimeQuerySchema } from "../validators/overtimeValidator.js";
import { calculateOvertimeController } from "../controllers/overtimeController.js";

const router = Router();

router.use(authMiddleware);

router.get(
  "/calculate",
  validateMiddleware(overtimeQuerySchema),
  calculateOvertimeController
);

export default router;