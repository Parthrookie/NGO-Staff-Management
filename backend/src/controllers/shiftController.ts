import type { Request, Response, NextFunction } from "express";
import {
  createShift,
  getShifts,
  getShiftById,
  updateShift,
  deleteShift,
} from "../services/shiftService.js";
import AppError from "../utils/AppError.js";

export const createShiftController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { body } = res.locals.validated;
    const shift = await createShift(body);

    res.status(201).json({
      success: true,
      message: "Shift created successfully",
      data: shift,
    });
  } catch (error) {
    next(error);
  }
};

export const getShiftsController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;
    const query = res.locals.validated?.query ?? {};

    // Staff members can only view their own shifts.
    if (user.role === "STAFF") {
      query.userId = user.id;
    }

    const shifts = await getShifts(query);

    res.status(200).json({
      success: true,
      results: shifts.length,
      data: shifts,
    });
  } catch (error) {
    next(error);
  }
};

export const getShiftByIdController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = res.locals.validated.params;
    const shift = await getShiftById(id);
    const user = res.locals.user;

    if (user.role === "STAFF" && shift.userId !== user.id) {
      throw new AppError("You are not allowed to view this shift", 403);
    }

    res.status(200).json({
      success: true,
      data: shift,
    });
  } catch (error) {
    next(error);
  }
};

export const updateShiftController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = res.locals.validated.params;
    const { body } = res.locals.validated;
    const shift = await updateShift(id, body);

    res.status(200).json({
      success: true,
      message: "Shift updated successfully",
      data: shift,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteShiftController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = res.locals.validated.params;
    await deleteShift(id);

    res.status(200).json({
      success: true,
      message: "Shift deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};