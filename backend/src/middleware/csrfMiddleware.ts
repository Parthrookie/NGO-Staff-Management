import type { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";
import AppError from "../utils/AppError.js";

const csrfMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers["x-csrf-token"];

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string"
  ) {
    return next(new AppError("CSRF token missing", 403));
  }

  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);

  if (
    cookieBuffer.length !== headerBuffer.length ||
    !timingSafeEqual(cookieBuffer, headerBuffer)
  ) {
    return next(new AppError("Invalid CSRF token", 403));
  }

  next();
};

export default csrfMiddleware;