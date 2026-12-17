import { Router } from "express";
import { generateCsrfToken } from "../controllers/csrfController.js";

const router = Router();

// GET /api/csrf-token
router.get("/csrf-token", generateCsrfToken);

export default router;