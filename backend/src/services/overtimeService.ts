import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";

interface OvertimeInput {
  userId: string;
  from: Date;
  to: Date;
}

export const calculateOvertime = async ({
  userId,
  from,
  to,
}: OvertimeInput) => {
  if (to <= from) {
    throw new AppError(
      "End date must be after start date",
      400
    );
  }

  const rule = await prisma.overtimeRule.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  if (!rule) {
    throw new AppError("No active overtime rule found", 404);
  }

  const records = await prisma.attendance.findMany({
    where: {
      userId,
      clockOut: { not: null },
      clockIn: {
        gte: from,
        lt: to,
      },
    },
    include: {
      shift: true,
    },
    orderBy: {
      clockIn: "asc",
    },
  });

  const dailyTotals = new Map<string, number>();
  const weeklyTotals = new Map<string, number>();

  for (const record of records) {
    if (!record.clockOut) continue;

    const duration = Math.floor(
      (record.clockOut.getTime() - record.clockIn.getTime()) /
        60000
    );

    const breakMinutes = record.shift?.breakMinutes ?? 0;

    const workedMinutes = Math.max(
      0,
      duration - breakMinutes
    );

    const dayKey = record.clockIn.toISOString().slice(0, 10);

    const weekStart = new Date(record.clockIn);
    weekStart.setUTCHours(0, 0, 0, 0);

    weekStart.setUTCDate(
      weekStart.getUTCDate() -
        ((weekStart.getUTCDay() + 6) % 7)
    );

    const weekKey = weekStart.toISOString().slice(0, 10);

    dailyTotals.set(
      dayKey,
      (dailyTotals.get(dayKey) ?? 0) + workedMinutes
    );

    weeklyTotals.set(
      weekKey,
      (weeklyTotals.get(weekKey) ?? 0) + workedMinutes
    );
  }

  let dailyOvertimeMinutes = 0;

  for (const minutes of dailyTotals.values()) {
    dailyOvertimeMinutes += Math.max(
      0,
      minutes - rule.dailyThresholdMinutes
    );
  }

  let weeklyAdditionalOvertimeMinutes = 0;

  for (const minutes of weeklyTotals.values()) {
    weeklyAdditionalOvertimeMinutes += Math.max(
      0,
      minutes - rule.weeklyThresholdMinutes
    );
  }

  // Prevent daily overtime from being counted twice.
  const weeklyOvertimeMinutes = Math.max(
    0,
    weeklyAdditionalOvertimeMinutes -
      dailyOvertimeMinutes
  );

  const totalOvertimeMinutes =
    dailyOvertimeMinutes + weeklyOvertimeMinutes;

  const totalWorkedMinutes = Array.from(
    dailyTotals.values()
  ).reduce((total, minutes) => total + minutes, 0);

  return {
    userId,
    period: {
      from,
      to,
    },
    totalWorkedMinutes,
    dailyOvertimeMinutes,
    weeklyOvertimeMinutes,
    totalOvertimeMinutes,
    overtimeMultiplier: rule.overtimeMultiplier,
  };
};
