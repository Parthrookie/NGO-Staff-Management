import api from "./api";

export interface DashboardStatistics {
  // Admin / Manager statistics
  totalStaff?: number;
  activeShifts?: number;

  // Common statistics
  presentToday: number;
  overtimeHours: number;

  // Staff statistics
  totalShifts?: number;
  totalWorkedHours?: number;
}

export interface DashboardAttendance {
  id: string;
  userId: string;
  clockIn: string;
  clockOut: string | null;
  status: string;

  user?: {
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

export interface DashboardShift {
  id: string;
  startsAt: string;
  endsAt: string;
  status: string;

  user?: {
    id: string;
    name: string;
    email: string;
  };

  template?: {
    id: string;
    name?: string;
  } | null;
}

export interface DashboardSummary {
  statistics: DashboardStatistics;
  recentAttendance: DashboardAttendance[];
  upcomingShifts: DashboardShift[];
}

interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardSummary;
}

export const getDashboardSummary =
  async (): Promise<DashboardSummary> => {
    const response = await api.get<DashboardResponse>(
      "/dashboard/summary"
    );

    return response.data.data;
  };