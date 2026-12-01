import { apiClient } from "@/lib/api-client";
import type {
  CreatePermissionTemplatePayload,
  CreateRoleTemplatePayload,
  PermissionTemplate,
  RoleTemplate,
} from "../types";

const basePath = "/api/admin";

export const roleTemplatesApi = {
  getRoleTemplates: (): Promise<RoleTemplate[]> =>
    apiClient.get(`${basePath}/role-templates`),
  getPermissionTemplates: (): Promise<PermissionTemplate[]> =>
    apiClient.get(`${basePath}/permission-templates`),
  createRoleTemplate: (payload: CreateRoleTemplatePayload): Promise<RoleTemplate> =>
    apiClient.post(`${basePath}/role-templates`, payload),
  createPermissionTemplate: (
    payload: CreatePermissionTemplatePayload,
  ): Promise<PermissionTemplate> =>
    apiClient.post(`${basePath}/permission-templates`, payload),
};
