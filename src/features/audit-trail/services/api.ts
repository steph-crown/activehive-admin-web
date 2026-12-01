import { apiClient } from "@/lib/api-client";
import type { AuditLogsParams, PaginatedAuditLogs } from "../types";

export const auditTrailApi = {
  getAuditLogs: (params: AuditLogsParams = {}): Promise<PaginatedAuditLogs> =>
    apiClient.get("/api/audit-trail", { params }),
};
