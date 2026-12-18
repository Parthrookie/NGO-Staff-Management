import api from "./api";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE";

export interface Attendance {
  id: string;
  userId: string;
  shiftId: string | null;
  clockIn: string;
  clockOut: string | null;
  notes: string | null;
  status: AttendanceStatus;

  user: {
    id: string;
    name: string;
    email: string;
  };

  shift?: {
    id: string;
    startsAt: string;
    endsAt: string;
    status: string;
  } | null;
}

export interface AttendanceFilters {
  userId?: string;
  from?: string;
  to?: string;
  month?: number;
  year?: number;
}

export interface ClockInInput {
  shiftId?: string;
  notes?: string;
}

export interface ClockOutInput {
  notes?: string;
}

interface AttendanceListResponse {
  success: boolean;
  results: number;
  data: Attendance[];
}

interface AttendanceResponse {
  success: boolean;
  message: string;
  data: Attendance;
}

export const getAttendanceHistory = async (
  filters: AttendanceFilters = {},
): Promise<Attendance[]> => {
  const response = await api.get<AttendanceListResponse>(
    "/attendance",
    {
      params: filters,
    },
  );

  return response.data.data;
};

export const clockIn = async (
  data: ClockInInput = {},
): Promise<Attendance> => {
  const response = await api.post<AttendanceResponse>(
    "/attendance/clock-in",
    data,
    {
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
    },
  );

  return response.data.data;
};

export const clockOut = async (
  data: ClockOutInput = {},
): Promise<Attendance> => {
  const response = await api.post<AttendanceResponse>(
    "/attendance/clock-out",
    data,
    {
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
    },
  );

  return response.data.data;
};