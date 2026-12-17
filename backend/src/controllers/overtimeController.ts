import type { Request, Response, NextFunction } from "express";
import { calculateOvertime } from "../services/overtimeService.js";
import AppError from "../utils/AppError.js";

export const calculateOvertimeController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;
    const query = res.locals.validated.query;

    const userId =
      user.role === "STAFF"
        ? user.id
        : query.userId;

    if (!userId) {
      throw new AppError(
        "Please provide a staff userId",
        400
      );
    }

    const result = await calculateOvertime({
      userId,
      from: new Date(query.from),
      to: new Date(query.to),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};