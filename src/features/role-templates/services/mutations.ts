import { useMutation, useQueryClient } from "@tanstack/react-query";

import type {
  CreatePermissionTemplatePayload,
  CreateRoleTemplatePayload,
} from "../types";
import { roleTemplatesApi } from "./api";
import { roleTemplateQueryKeys } from "./queries";

export const useCreateRoleTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRoleTemplatePayload) =>
      roleTemplatesApi.createRoleTemplate(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: roleTemplateQueryKeys.all }),
  });
};

export const useCreatePermissionTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePermissionTemplatePayload) =>
      roleTemplatesApi.createPermissionTemplate(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: roleTemplateQueryKeys.all }),
  });
};
