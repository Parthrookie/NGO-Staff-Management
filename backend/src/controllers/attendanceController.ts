import type { Request, Response, NextFunction } from "express";
import {
  clockIn,
  clockOut,
  getAttendanceHistory,
  getAttendanceById,
} from "../services/attendanceService.js";
import AppError from "../utils/AppError.js";

export const clockInController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { body } = res.locals.validated;
    const user = res.locals.user;

    const attendance = await clockIn(user.id, body);

    res.status(201).json({
      success: true,
      message: "Clock-in recorded successfully",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

export const clockOutController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { body } = res.locals.validated;
    const user = res.locals.user;

    const attendance = await clockOut(user.id, body);

    res.status(200).json({
      success: true,
      message: "Clock-out recorded successfully",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttendanceHistoryController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;
    const query = res.locals.validated.query;

    if (user.role === "STAFF") {
      query.userId = user.id;
    }

    const records = await getAttendanceHistory(query);

    res.status(200).json({
      success: true,
      results: records.length,
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttendanceByIdController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = res.locals.validated.params;
    const user = res.locals.user;

    const attendance = await getAttendanceById(id);

    if (
      user.role === "STAFF" &&
      attendance.userId !== user.id
    ) {
      throw new AppError(
        "You are not allowed to view this attendance record",
        403
      );
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

export const exportMonthlyAttendanceController = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = res.locals.user;
    const query = res.locals.validated.query;

    if (!query.month || !query.year) {
      throw new AppError("Month and year are required for export", 400);
    }

    if (user.role === "STAFF") {
      query.userId = user.id;
    }

    const records = await getAttendanceHistory(query);

    const escapeCsv = (value: unknown): string => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["Staff Name", "Email", "Clock In", "Clock Out", "Status", "Notes"],
      ...records.map((record) => [
        record.user.name,
        record.user.email,
        record.clockIn.toISOString(),
        record.clockOut?.toISOString() ?? "",
        record.status,
        record.notes ?? "",
      ]),
    ];

    const csv = rows
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="attendance-${query.year}-${String(query.month).padStart(2, "0")}.csv"`
    );

    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};