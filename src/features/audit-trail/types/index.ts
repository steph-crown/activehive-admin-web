export type AuditAction = "CREATE" | "UPDATE" | "DELETE";

export type AuditLog = {
  id: string;
  entityType: string;
  entityId: string;
  action: AuditAction;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  userId: string | null;
  userEmail: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

/** The audit endpoint pages differently from the admin lists: totals are top-level. */
export type PaginatedAuditLogs = {
  data: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AuditLogsParams = {
  page?: number;
  limit?: number;
  entityType?: string;
  action?: AuditAction;
  userEmail?: string;
  startDate?: string;
  endDate?: string;
};
