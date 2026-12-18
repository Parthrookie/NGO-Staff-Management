import prisma from "../config/database.js";
import { calculateOvertime } from "./overtimeService.js";

interface DashboardInput {
  userId: string;
  role: string;
}

export const getDashboardSummary = async ({
  userId,
  role,
}: DashboardInput) => {
  const now = new Date();

  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const startOfNextMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1
  );

  // STAFF dashboard: personal statistics only.
  if (role === "STAFF") {
    const [
      totalShifts,
      todayAttendance,
      recentAttendance,
      upcomingShifts,
      overtime,
    ] = await Promise.all([
      prisma.shift.count({
        where: { userId },
      }),

      prisma.attendance.findMany({
        where: {
          userId,
          clockIn: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        orderBy: { clockIn: "desc" },
      }),

      prisma.attendance.findMany({
        where: { userId },
        take: 5,
        orderBy: { clockIn: "desc" },
        include: { shift: true },
      }),

      prisma.shift.findMany({
        where: {
          userId,
          status: "SCHEDULED",
          startsAt: { gte: now },
        },
        take: 5,
        orderBy: { startsAt: "asc" },
        include: { template: true },
      }),

      calculateOvertime({
        userId,
        from: startOfMonth,
        to: startOfNextMonth,
      }),
    ]);

    return {
      statistics: {
        totalShifts,
        presentToday: todayAttendance.length,
        overtimeHours: Number(
          (overtime.totalOvertimeMinutes / 60).toFixed(1)
        ),
        totalWorkedHours: Number(
          (overtime.totalWorkedMinutes / 60).toFixed(1)
        ),
      },

      recentAttendance,
      upcomingShifts,
    };
  }

  // ADMIN / MANAGER dashboard: organization-wide statistics.
  const [
    totalStaff,
    activeShifts,
    todayAttendance,
    recentAttendance,
    upcomingShifts,
    staffMembers,
  ] = await Promise.all([
    prisma.user.count({
      where: { role: "STAFF" },
    }),

    prisma.shift.count({
      where: { status: "SCHEDULED" },
    }),

    prisma.attendance.findMany({
      where: {
        clockIn: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      select: { userId: true },
      distinct: ["userId"],
    }),

    prisma.attendance.findMany({
      take: 5,
      orderBy: { clockIn: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),

    prisma.shift.findMany({
      where: {
        status: "SCHEDULED",
        startsAt: { gte: now },
      },
      take: 5,
      orderBy: { startsAt: "asc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        template: true,
      },
    }),

    prisma.user.findMany({
      where: { role: "STAFF" },
      select: { id: true },
    }),
  ]);

  const overtimeResults = await Promise.all(
    staffMembers.map((staff) =>
      calculateOvertime({
        userId: staff.id,
        from: startOfMonth,
        to: startOfNextMonth,
      })
    )
  );

  const totalOvertimeMinutes = overtimeResults.reduce(
    (total, result) => total + result.totalOvertimeMinutes,
    0
  );

  return {
    statistics: {
      totalStaff,
      activeShifts,
      presentToday: todayAttendance.length,
      overtimeHours: Number(
        (totalOvertimeMinutes / 60).toFixed(1)
      ),
    },

    recentAttendance,
    upcomingShifts,
  };
};