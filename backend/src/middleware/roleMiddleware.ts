import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError.js";

const roleMiddleware = (...allowedRoles: string[]) => {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const user = res.locals.user;

    if (!user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403)
      );
    }

    next();
  };
};

export default roleMiddleware;