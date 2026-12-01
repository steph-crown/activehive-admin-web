import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { AuditLogsParams, PaginatedAuditLogs } from "../types";
import { auditTrailApi } from "./api";

export const auditTrailQueryKeys = {
  all: ["audit-trail"] as const,
  list: (params: AuditLogsParams) =>
    [...auditTrailQueryKeys.all, "list", params] as const,
};

export const useAuditLogsQuery = (params: AuditLogsParams) =>
  useQuery<PaginatedAuditLogs>({
    queryKey: auditTrailQueryKeys.list(params),
    queryFn: () => auditTrailApi.getAuditLogs(params),
    placeholderData: keepPreviousData,
  });
