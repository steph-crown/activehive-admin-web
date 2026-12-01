import { useMemo, useState } from "react";

import { ListPageShell } from "@/components/layouts/list-page-shell";
import { TableCardSkeleton } from "@/components/loader/page-skeleton";
import { QueryError } from "@/components/molecules/query-error";
import {
  TableFilterBar,
  TableFilterSelect,
} from "@/components/molecules/table-filter-bar";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { rowMatchesDateField, rowMatchesSearch } from "@/lib/table-filters";
import { useTrainerVerificationsQuery } from "../services";
import type { TrainerVerification } from "../types";
import {
  ReviewVerificationDialog,
  type ReviewDecision,
} from "./review-verification-dialog";
import { TrainerVerificationsTable } from "./trainer-verifications-table";
import { VerificationDetailsDialog } from "./verification-details-dialog";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "under_review", label: "Under review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const SEARCH_FIELDS = [
  "trainer.firstName",
  "trainer.lastName",
  "trainer.email",
  "governmentIdType",
] as const;

export function TrainerVerificationsPage() {
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebouncedValue(searchInput.trim());
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [viewing, setViewing] = useState<TrainerVerification | null>(null);
  const [review, setReview] = useState<{
    verification: TrainerVerification;
    decision: ReviewDecision;
  } | null>(null);

  const { data, isLoading, error, refetch } = useTrainerVerificationsQuery();

  const rows = useMemo(
    () =>
      (data ?? []).filter((row) => {
        if (statusFilter !== "all" && row.status !== statusFilter) return false;
        if (!rowMatchesSearch(row, searchQuery, SEARCH_FIELDS)) return false;
        return rowMatchesDateField(row.createdAt, dateFilter);
      }),
    [data, statusFilter, searchQuery, dateFilter],
  );

  return (
    <ListPageShell
      title="Trainer Verification"
      description="Review documents submitted by freelance trainers. Approved trainers become visible to members."
    >
      <VerificationDetailsDialog
        verification={viewing}
        open={viewing != null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      />
      <ReviewVerificationDialog
        verification={review?.verification ?? null}
        decision={review?.decision ?? null}
        open={review != null}
        onOpenChange={(open) => {
          if (!open) setReview(null);
        }}
      />
      {isLoading && !data ? (
        <TableCardSkeleton rows={8} columns={5} />
      ) : (
        <>
          <TableFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchPlaceholder="Search trainers..."
            dateValue={dateFilter}
            onDateChange={setDateFilter}
            extraFilters={
              <TableFilterSelect
                value={statusFilter}
                onValueChange={setStatusFilter}
                placeholder="Status"
                options={STATUS_OPTIONS}
                aria-label="Filter by verification status"
              />
            }
          />
          {error && !data ? (
            <QueryError
              error={error}
              title="Could not load verifications"
              onRetry={() => void refetch()}
            />
          ) : (
            <TrainerVerificationsTable
              data={rows}
              onView={setViewing}
              onApprove={(verification) =>
                setReview({ verification, decision: "approved" })
              }
              onReject={(verification) =>
                setReview({ verification, decision: "rejected" })
              }
            />
          )}
        </>
      )}
    </ListPageShell>
  );
}
