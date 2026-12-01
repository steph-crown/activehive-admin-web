import { useEffect, useState } from "react";

import { QueryError } from "@/components/molecules/query-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLeaderboardRankingsQuery } from "../services";
import { humanize, type PlatformLeaderboard } from "../types";

type Props = {
  readonly leaderboard: PlatformLeaderboard | null;
  readonly onOpenChange: (open: boolean) => void;
};

export function LeaderboardRankingsDialog({ leaderboard, onOpenChange }: Props) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [leaderboard?.id]);
  const { data, isLoading, error, refetch } = useLeaderboardRankingsQuery(
    leaderboard?.id ?? null,
    page,
  );

  return (
    <Dialog open={leaderboard !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{leaderboard?.name ?? "Rankings"}</DialogTitle>
          <DialogDescription>
            Current standings
            {leaderboard
              ? ` · ${humanize(leaderboard.metric)} · ${humanize(leaderboard.period)}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : error || !data ? (
          <QueryError error={error} title="Could not load rankings" onRetry={() => void refetch()} />
        ) : (
          <div className="space-y-3">
            {!data.leaderboard.supported ? (
              <p className="text-muted-foreground rounded-md border border-dashed p-3 text-sm">
                The platform does not record this metric, so nothing can be ranked.
              </p>
            ) : null}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.entries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground text-center">
                      No ranked participants yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.entries.map((e) => (
                    <TableRow key={`${e.rank}-${e.userId ?? e.userName}`}>
                      <TableCell className="tabular-nums">{e.rank}</TableCell>
                      <TableCell>{e.userName}</TableCell>
                      <TableCell className="text-right tabular-nums">{e.score}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Page {data.pagination.page} of {data.pagination.totalPages} ·{" "}
                {data.pagination.total} ranked
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
