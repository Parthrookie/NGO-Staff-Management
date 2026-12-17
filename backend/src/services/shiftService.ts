import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

interface CreateShiftInput {
  userId: string;
  templateId?: string;
  startsAt: string;
  endsAt: string;
  breakMinutes: number;
}

interface UpdateShiftInput {
  startsAt?: string;
  endsAt?: string;
  breakMinutes?: number;
  status?: "SCHEDULED" | "COMPLETED" | "CANCELLED";
}

const handleShiftError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2003"
  ) {
    throw new AppError(
      "Staff member already has an overlapping shift",
      409
    );
  }

  throw error;
};

export const createShift = async (data: CreateShiftInput) => {
  const staff = await prisma.user.findUnique({
    where: { id: data.userId },
  });

  if (!staff || !staff.isActive) {
    throw new AppError("Active staff member not found", 404);
  }

  if (staff.role !== "STAFF") {
    throw new AppError("Shifts can only be assigned to staff members", 400);
  }

  if (data.templateId) {
    const template = await prisma.shiftTemplate.findUnique({
      where: { id: data.templateId },
    });

    if (!template || !template.isActive) {
      throw new AppError("Active shift template not found", 404);
    }
  }

  const duration =
    (new Date(data.endsAt).getTime() -
      new Date(data.startsAt).getTime()) / 60000;

  if (data.breakMinutes >= duration) {
    throw new AppError("Break must be shorter than the shift duration", 400);
  }

  try {
    return await prisma.shift.create({
      data: {
        userId: data.userId,
        templateId: data.templateId,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        breakMinutes: data.breakMinutes,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        template: true,
      },
    });
  } catch (error) {
    handleShiftError(error);
  }
};

export const getShifts = async (filters: {
  userId?: string;
  status?: string;
  from?: string;
  to?: string;
}) => {
  return prisma.shift.findMany({
    where: {
      ...(filters.userId && { userId: filters.userId }),
      ...(filters.status && { status: filters.status }),
      ...(filters.from || filters.to
        ? {
            startsAt: {
              ...(filters.from && { gte: new Date(filters.from) }),
              ...(filters.to && { lte: new Date(filters.to) }),
            },
          }
        : {}),
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      template: true,
    },
    orderBy: { startsAt: "asc" },
  });
};

export const getShiftById = async (id: string) => {
  const shift = await prisma.shift.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      template: true,
      attendance: true,
    },
  });

  if (!shift) {
    throw new AppError("Shift not found", 404);
  }

  return shift;
};

export const updateShift = async (
  id: string,
  data: UpdateShiftInput
) => {
  const existing = await prisma.shift.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError("Shift not found", 404);
  }

  const startsAt = data.startsAt
    ? new Date(data.startsAt)
    : existing.startsAt;

  const endsAt = data.endsAt
    ? new Date(data.endsAt)
    : existing.endsAt;

  const breakMinutes =
    data.breakMinutes ?? existing.breakMinutes;

  if (endsAt <= startsAt) {
    throw new AppError("Shift end time must be after start time", 400);
  }

  if (
    breakMinutes < 0 ||
    breakMinutes >= (endsAt.getTime() - startsAt.getTime()) / 60000
  ) {
    throw new AppError("Invalid break duration", 400);
  }

  try {
    return await prisma.shift.update({
      where: { id },
      data: {
        ...(data.startsAt && { startsAt }),
        ...(data.endsAt && { endsAt }),
        ...(data.breakMinutes !== undefined && { breakMinutes }),
        ...(data.status && { status: data.status }),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        template: true,
      },
    });
  } catch (error) {
    handleShiftError(error);
  }
};

export const deleteShift = async (id: string) => {
  const shift = await prisma.shift.findUnique({
    where: { id },
    include: { attendance: true },
  });

  if (!shift) {
    throw new AppError("Shift not found", 404);
  }

  if (shift.attendance) {
    throw new AppError(
      "Cannot delete a shift that has attendance records",
      409
    );
  }

  return prisma.shift.delete({
    where: { id },
  });
};