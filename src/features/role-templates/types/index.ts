export type PermissionTemplate = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  createdAt: string;
};

export type RoleTemplate = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  permissions: PermissionTemplate[] | null;
  createdAt: string;
};

export type CreatePermissionTemplatePayload = {
  name: string;
  code: string;
  description?: string;
};

export type CreateRoleTemplatePayload = {
  name: string;
  description?: string;
  permissionCodes: string[];
};
