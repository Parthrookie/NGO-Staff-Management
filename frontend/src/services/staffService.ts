import api from "./api";
import type { User } from "../types/auth";

interface StaffResponse {
  success: boolean;
  results: number;
  data: User[];
}

export const getStaffMembers = async (): Promise<User[]> => {
  const response = await api.get<StaffResponse>("/staff");

  return response.data.data;
};