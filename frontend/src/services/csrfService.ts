import api from "./api";

interface CsrfResponse {
  success: boolean;
  message: string;
  csrfToken: string;
}

export async function generateCsrfToken(): Promise<string> {
  const response = await api.get<CsrfResponse>("/csrf-token");

  return response.data.csrfToken;
}