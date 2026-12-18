import api from "./api";

export type ShiftStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED";

export interface Shift {
  id: string;
  userId: string;
  templateId: string | null;
  startsAt: string;
  endsAt: string;
  breakMinutes: number;
  status: ShiftStatus;

  user: {
    id: string;
    name: string;
    email: string;
  };

  template?: {
    id: string;
    name?: string;
  } | null;
}

export interface CreateShiftInput {
  userId: string;
  templateId?: string;
  startsAt: string;
  endsAt: string;
  breakMinutes: number;
}

interface ShiftResponse {
  success: boolean;
  results: number;
  data: Shift[];
}

interface CreateShiftResponse {
  success: boolean;
  message: string;
  data: Shift;
}

interface ShiftFilters {
  status?: ShiftStatus;
  from?: string;
  to?: string;
}

export const getShifts = async (
  filters: ShiftFilters = {},
): Promise<Shift[]> => {
  const response = await api.get<ShiftResponse>("/shifts", {
    params: filters,
  });

  return response.data.data;
};

export const createShift = async (
  shiftData: CreateShiftInput,
): Promise<Shift> => {
  const response = await api.post<CreateShiftResponse>(
    "/shifts",
    shiftData,
    {
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
    },
  );

  return response.data.data;
};