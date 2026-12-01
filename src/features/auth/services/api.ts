import { apiClient } from "@/lib/api-client";
import type {
  AuthCredentials,
  AuthResponse,
} from "../types";

const basePath = "/api/auth";

export const authApi = {
  login: (payload: AuthCredentials): Promise<AuthResponse> =>
    apiClient.post<AuthResponse>(`${basePath}/login`, payload),
  logout: (refreshToken: string): Promise<unknown> =>
    apiClient.post<unknown>(`${basePath}/logout`, { refreshToken }),
  forgotPassword: (payload: { email: string }): Promise<unknown> =>
    apiClient.post<unknown>(`${basePath}/forgot-password`, payload),
  resetPassword: (payload: {
    token: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<unknown> =>
    apiClient.post<unknown>(`${basePath}/reset-password`, payload),
};
