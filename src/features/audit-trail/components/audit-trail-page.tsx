import { useMemo, useState } from "react";

import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAuditLogsQuery } from "../services";
import type { AuditAction, AuditLog, AuditLogsParams } from "../types";
import { AuditLogDetailsDialog } from "./audit-log-details-dialog";
import { AuditTrailTable } from "./audit-trail-table";

const ACTION_OPTIONS = [
  { value: "all", label: "All actions" },
  { value: "CREATE", label: "Create" },
  { value: "UPDATE", label: "Update" },
  { value: "DELETE", label: "Delete" },
];

export function AuditTrailPage() {
  const [emailInput, setEmailInput] = useState("");
  const userEmail = useDebouncedValue(emailInput.trim());
  const [entityInput, setEntityInput] = useState("");
  const entityType = useDebouncedValue(entityInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [viewing, setViewing] = useState<AuditLog | null>(null);

  const params = useMemo<AuditLogsParams>(() => {
    const next: AuditLogsParams = { page, limit };
    if (userEmail) next.userEmail = userEmail;
    if (entityType) next.entityType = entityType;
    if (actionFilter !== "all") next.action = actionFilter as AuditAction;
    if (dateFilter) {
      next.startDate = `${dateFilter}T00:00:00.000Z`;
      next.endDate = `${dateFilter}T23:59:59.999Z`;
    }
    return next;
  }, [page, limit, userEmail, entityType, actionFilter, dateFilter]);

  const { data, isLoading, error, refetch } = useAuditLogsQuery(params);

  return (
    <ListPageShell
      title="Audit Trail"
      description="Every create, update and delete recorded on the platform. Email and entity type filters match exactly."
    >
      <AuditLogDetailsDialog
        log={viewing}
        open={viewing != null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      />
      <TableFilterBar
        searchValue={emailInput}
        onSearchChange={(value) => {
          setEmailInput(value);
          setPage(1);
        }}
        searchPlaceholder="Actor email (exact)..."
        dateValue={dateFilter}
        onDateChange={(value) => {
          setDateFilter(value);
          setPage(1);
        }}
        extraFilters={
          <>
            <Input
              value={entityInput}
              onChange={(event) => {
                setEntityInput(event.target.value);
                setPage(1);
              }}
              placeholder="Entity type (e.g. Gym)"
              aria-label="Filter by entity type"
              className="h-10 w-[200px] border-[#F4F4F4] bg-white"
            />
            <TableFilterSelect
              value={actionFilter}
              onValueChange={(value) => {
                setActionFilter(value);
                setPage(1);
              }}
              placeholder="Action"
              options={ACTION_OPTIONS}
              aria-label="Filter by action"
            />
          </>
        }
      />
      {isLoading ? (
        <TableCardSkeleton rows={8} columns={6} />
      ) : error ? (
        <QueryError
          error={error}
          title="Could not load the audit trail"
          onRetry={() => void refetch()}
        />
      ) : (
        <AuditTrailTable
          data={data?.data ?? []}
          onView={setViewing}
          pageIndex={page - 1}
          pageCount={data?.totalPages ?? 1}
          onPageChange={(pageIndex, pageSize) => {
            setPage(pageIndex + 1);
            setLimit(pageSize);
          }}
        />
      )}
    </ListPageShell>
  );
}
