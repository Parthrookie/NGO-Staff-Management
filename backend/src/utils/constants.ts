export const USER_ROLES = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  MANAGER: "MANAGER",
} as const;

export const SHIFT_STATUS = {
  SCHEDULED: "SCHEDULED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export const ATTENDANCE_STATUS = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  LATE: "LATE",
} as const;

export const IDEMPOTENCY_STATUS = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
} as const;