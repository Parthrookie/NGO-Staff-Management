import api from "./api";
import { generateCsrfToken } from "./csrfService";

import type {
  AuthResponse,
  LoginCredentials,
} from "../types/auth";

export const loginUser = async (
  credentials: LoginCredentials,
): Promise<AuthResponse> => {
  // Generate CSRF token before login
  await generateCsrfToken();

  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials,
    {
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
    },
  );

  return response.data;
};