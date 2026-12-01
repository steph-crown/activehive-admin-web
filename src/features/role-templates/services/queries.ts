import { useQuery } from "@tanstack/react-query";

import type { PermissionTemplate, RoleTemplate } from "../types";
import { roleTemplatesApi } from "./api";

export const roleTemplateQueryKeys = {
  all: ["role-templates"] as const,
  roles: () => [...roleTemplateQueryKeys.all, "roles"] as const,
  permissions: () => [...roleTemplateQueryKeys.all, "permissions"] as const,
};

export const useRoleTemplatesQuery = () =>
  useQuery<RoleTemplate[]>({
    queryKey: roleTemplateQueryKeys.roles(),
    queryFn: () => roleTemplatesApi.getRoleTemplates(),
  });

export const usePermissionTemplatesQuery = () =>
  useQuery<PermissionTemplate[]>({
    queryKey: roleTemplateQueryKeys.permissions(),
    queryFn: () => roleTemplatesApi.getPermissionTemplates(),
  });
