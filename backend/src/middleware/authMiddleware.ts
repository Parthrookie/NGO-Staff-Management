import { Router } from "express";
import validateMiddleware from "../middleware/validateMiddleware.js";
import idempotencyMiddleware from "../middleware/idempotencyMiddleware.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/authValidator.js";

import {
  registerController,
  loginController,
} from "../controllers/authController.js";

const router = Router();

router.post(
  "/register",
  validateMiddleware(registerSchema),
  idempotencyMiddleware,
  registerController
);

router.post(
  "/login",
  validateMiddleware(loginSchema),
  idempotencyMiddleware,
  loginController
);

export default router;