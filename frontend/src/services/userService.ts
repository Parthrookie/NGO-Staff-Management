import api from "./api";

import type { User } from "../types/auth";

interface CurrentUserResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<CurrentUserResponse>("/users/me");

  return response.data.data.user;
};