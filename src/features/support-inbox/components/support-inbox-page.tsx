import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/data-table";
import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import { TableFilterSelect } from "@/components/molecules/table-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import { useSupportMessagesQuery } from "../services";
import type {
  SupportMessage,
  SupportMessageStatus,
  SupportMessageType,
  SupportMessagesParams,
} from "../types";
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_TYPE_LABELS,
  senderName,
} from "./support-display";
import { SupportMessageDialog } from "./support-message-dialog";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(SUPPORT_STATUS_LABELS) as SupportMessageStatus[]).map((value) => ({
    value,
    label: SUPPORT_STATUS_LABELS[value],
  })),
];
const TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  ...(Object.keys(SUPPORT_TYPE_LABELS) as SupportMessageType[]).map((value) => ({
    value,
    label: SUPPORT_TYPE_LABELS[value],
  })),
];

export function SupportInboxPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput.trim());
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openId, setOpenId] = useState<string | null>(null);

  const params = useMemo<SupportMessagesParams>(() => {
    const p: SupportMessagesParams = { page, limit };
    if (search) p.search = search;
    if (status !== "all") p.status = status as SupportMessageStatus;
    if (type !== "all") p.type = type as SupportMessageType;
    return p;
  }, [page, limit, search, status, type]);

  const { data, isLoading, error, refetch } = useSupportMessagesQuery(params);

  const columns = useMemo<ColumnDef<SupportMessage>[]>(
    () => [
      {
        id: "subject",
        header: "Message",
        cell: ({ row }) => {
          const m = row.original;
          const unread = !m.readAt;
          return (
            <div className="flex max-w-[420px] items-start gap-2">
              <span
                aria-label={unread ? "Unread" : "Read"}
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  unread ? "bg-primary" : "bg-transparent",
                )}
              />
              <div className="min-w-0">
                <div className={cn("truncate", unread ? "font-semibold" : "font-medium")}>
                  {m.subject?.trim() || "(no subject)"}
                </div>
                <div className="text-muted-foreground line-clamp-1 text-xs">{m.message}</div>
              </div>
            </div>
          );
        },
      },
      {
        id: "sender",
        header: "From",
        cell: ({ row }) => <span className="text-sm">{senderName(row.original)}</span>,
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => <Badge variant="outline">{SUPPORT_TYPE_LABELS[row.original.type]}</Badge>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="secondary">{SUPPORT_STATUS_LABELS[row.original.status]}</Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Received",
        cell: ({ row }) => (
          <span className="text-sm">{new Date(row.original.createdAt).toLocaleString()}</span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <Button variant="outline" size="sm" onClick={() => setOpenId(row.original.id)}>
            Open
          </Button>
        ),
      },
    ],
    [],
  );

  const unread = data?.unreadCount;

  return (
    <ListPageShell
      title="Support Inbox"
      description="Feedback, contact and support messages sent from the mobile apps."
      actions={
        unread != null ? (
          <Badge variant={unread > 0 ? "default" : "secondary"}>
            {unread} unread
          </Badge>
        ) : null
      }
    >
      <SupportMessageDialog
        messageId={openId}
        onOpenChange={(open) => {
          if (!open) setOpenId(null);
        }}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Input
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setPage(1);
          }}
          placeholder="Search subject, message or email..."
          className="h-10 min-w-[260px] flex-1 border-[#F4F4F4] bg-white"
          maxLength={100}
        />
        <TableFilterSelect
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          placeholder="Status"
          options={STATUS_OPTIONS}
          aria-label="Filter by status"
        />
        <TableFilterSelect
          value={type}
          onValueChange={(v) => {
            setType(v);
            setPage(1);
          }}
          placeholder="Type"
          options={TYPE_OPTIONS}
          aria-label="Filter by type"
        />
      </div>
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={5} />
      ) : error && !data ? (
        <QueryError error={error} title="Could not load messages" onRetry={() => void refetch()} />
      ) : (
        <DataTable
          data={data?.data ?? []}
          columns={columns}
          enableDrag={false}
          enableSelection={false}
          getRowId={(row) => row.id}
          emptyMessage="No messages found."
          pageIndex={page - 1}
          pageCount={data?.pagination.totalPages}
          onPageChange={(pageIndex, pageSize) => {
            setPage(pageIndex + 1);
            setLimit(pageSize);
          }}
        />
      )}
    </ListPageShell>
  );
}
