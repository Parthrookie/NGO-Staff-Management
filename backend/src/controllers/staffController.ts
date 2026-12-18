import type { Request, Response, NextFunction } from "express";
import { getStaff } from "../services/staffService.js";

export const getStaffController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const staff = await getStaff();

    res.status(200).json({
      success: true,
      results: staff.length,
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};