import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import prisma from "../config/database.js";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError("Authentication required", 401));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(new AppError("Invalid authentication token", 401));
    }

    const decoded = jwt.verify(token, env.jwtSecret);

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string"
    ) {
      return next(new AppError("Invalid authentication token", 401));
    }

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      return next(new AppError("User not found", 401));
    }

    if (!user.isActive) {
      return next(new AppError("Your account has been deactivated", 403));
    }

    res.locals.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

export default authMiddleware;