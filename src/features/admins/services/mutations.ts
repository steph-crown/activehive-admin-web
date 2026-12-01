import { profileQueryKeys } from "@/features/profile/services/queries";
import { usersQueryKeys } from "@/features/users/services/queries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminsApi,
  type CreateAdminFormData,
  type UpdateAdminPayload,
} from "./api";
import { adminsQueryKeys } from "./queries";

const invalidateAdmins = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({
    queryKey: adminsQueryKeys.list(),
  });
  queryClient.invalidateQueries({ queryKey: usersQueryKeys.all });
};

export const useCreateAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAdminFormData & { secretKey: string }) =>
      adminsApi.createAdmin(payload),
    onSuccess: () => {
      invalidateAdmins(queryClient);
    },
  });
};

export const useUpdateAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAdminPayload;
    }) => adminsApi.updateAdmin(id, payload),
    onSuccess: () => {
      invalidateAdmins(queryClient);
    },
  });
};

export const useDeleteAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminsApi.deleteAdmin(id),
    onSuccess: () => {
      invalidateAdmins(queryClient);
    },
  });
};

export const useDeactivateAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminsApi.deactivateAdmin(id),
    onSuccess: () => {
      invalidateAdmins(queryClient);
    },
  });
};

export const useActivateAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminsApi.activateAdmin(id),
    onSuccess: () => {
      invalidateAdmins(queryClient);
    },
  });
};

export const useSetSuperAdminMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isSuperAdmin }: { id: string; isSuperAdmin: boolean }) =>
      adminsApi.setSuperAdmin(id, isSuperAdmin),
    onSuccess: () => {
      invalidateAdmins(queryClient);
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.all });
    },
  });
};
