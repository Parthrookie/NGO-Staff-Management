import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

interface ClockInInput {
  shiftId?: string;
  notes?: string;
}

interface ClockOutInput {
  notes?: string;
}

export const clockIn = async (
  userId: string,
  data: ClockInInput
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.isActive) {
    throw new AppError("Active user not found", 404);
  }

  const activeAttendance = await prisma.attendance.findFirst({
    where: {
      userId,
      clockOut: null,
    },
  });

  if (activeAttendance) {
    throw new AppError(
      "You already have an active attendance session",
      409
    );
  }

  if (data.shiftId) {
    const shift = await prisma.shift.findUnique({
      where: { id: data.shiftId },
    });

    if (!shift || shift.userId !== userId) {
      throw new AppError("Assigned shift not found", 404);
    }

    if (shift.status !== "SCHEDULED") {
      throw new AppError(
        "Clock-in is only allowed for scheduled shifts",
        400
      );
    }

    const currentTime = new Date();

    if (currentTime < shift.startsAt) {
      throw new AppError(
        "Cannot clock in before the shift starts",
        400
      );
    }

    if (currentTime >= shift.endsAt) {
      throw new AppError(
        "Cannot clock in after the shift has ended",
        400
      );
    }
  }

  return prisma.attendance.create({
    data: {
      userId,
      shiftId: data.shiftId,
      clockIn: new Date(),
      notes: data.notes,
    },
    include: {
      shift: true,
    },
  });
};

export const clockOut = async (
  userId: string,
  data: ClockOutInput
) => {
  const attendance = await prisma.attendance.findFirst({
    where: {
      userId,
      clockOut: null,
    },
  });

  if (!attendance) {
    throw new AppError("No active attendance session found", 404);
  }

  const clockOutTime = new Date();

  return prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      clockOut: clockOutTime,
      ...(data.notes && {
        notes: data.notes,
      }),
    },
    include: {
      shift: true,
    },
  });
};

export const getAttendanceHistory = async (filters: {
  userId?: string;
  from?: string;
  to?: string;
  month?: number;
  year?: number;
}) => {
  const where: Record<string, any> = {};

  if (filters.userId) {
    where.userId = filters.userId;
  }

  if (filters.from || filters.to) {
    where.clockIn = {
      ...(filters.from && {
        gte: new Date(filters.from),
      }),
      ...(filters.to && {
        lte: new Date(filters.to),
      }),
    };
  }

  if (filters.month && filters.year) {
    where.clockIn = {
      gte: new Date(Date.UTC(filters.year, filters.month - 1, 1)),
      lt: new Date(Date.UTC(filters.year, filters.month, 1)),
    };
  }

  return prisma.attendance.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      shift: true,
    },
    orderBy: {
      clockIn: "desc",
    },
  });
};

export const getAttendanceById = async (id: string) => {
  const attendance = await prisma.attendance.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      shift: true,
    },
  });

  if (!attendance) {
    throw new AppError("Attendance record not found", 404);
  }

  return attendance;
};