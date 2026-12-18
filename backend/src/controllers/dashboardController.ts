import type { Request, Response, NextFunction } from "express";
import { getDashboardSummary } from "../services/dashboardService.js";

export const getDashboardSummaryController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;

    const summary = await getDashboardSummary({
      userId: user.id,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Dashboard summary fetched successfully",
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};