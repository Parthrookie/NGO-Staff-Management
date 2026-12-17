import type { Request, Response } from "express";
import { randomBytes } from "crypto";
import { env } from "../config/env.js";

export const generateCsrfToken = (_req: Request, res: Response) => {
  const csrfToken = randomBytes(32).toString("hex");

  res.cookie("csrfToken", csrfToken, {
    httpOnly: false,
    secure: env.nodeEnv === "production",
    sameSite: "strict",
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "CSRF token generated successfully",
    csrfToken,
  });
};