import { useMutation } from "@tanstack/react-query";
import { authApi } from "./api";
import type { AuthCredentials, AuthResponse } from "../types";

export const useLoginMutation = () =>
  useMutation<AuthResponse, Error, AuthCredentials>({
    mutationFn: async (payload) => authApi.login(payload),
  });

export const useForgotPasswordMutation = () =>
  useMutation<unknown, Error, { email: string }>({
    mutationFn: (payload) => authApi.forgotPassword(payload),
  });

export const useResetPasswordMutation = () =>
  useMutation<
    unknown,
    Error,
    { token: string; newPassword: string; confirmPassword: string }
  >({
    mutationFn: (payload) => authApi.resetPassword(payload),
  });
