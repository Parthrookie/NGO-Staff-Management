import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getCurrentUserController } from "../controllers/userController.js";

const router = Router();

// GET /api/users/me
router.get("/me", authMiddleware, getCurrentUserController);

export default router;