import api from "./api";

export interface OvertimeResult {
  userId: string;

  period: {
    from: string;
    to: string;
  };

  totalWorkedMinutes: number;
  dailyOvertimeMinutes: number;
  weeklyOvertimeMinutes: number;
  totalOvertimeMinutes: number;
  overtimeMultiplier: number;
}

interface OvertimeResponse {
  success: boolean;
  data: OvertimeResult;
}

export interface OvertimeFilters {
  from: string;
  to: string;
  userId?: string;
}

export const calculateOvertime = async (
  filters: OvertimeFilters,
): Promise<OvertimeResult> => {
  const response = await api.get<OvertimeResponse>(
    "/overtime/calculate",
    {
      params: filters,
    },
  );

  return response.data.data;
};