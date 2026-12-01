import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";
import type { AuditLog } from "../types";

type AuditLogDetailsDialogProps = {
  readonly log: AuditLog | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

function JsonBlock({
  label,
  value,
}: {
  readonly label: string;
  readonly value: Record<string, unknown> | null;
}) {
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs font-medium uppercase">
        {label}
      </p>
      {value ? (
        <pre className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs">
          {JSON.stringify(value, null, 2)}
        </pre>
      ) : (
        <p className="text-muted-foreground text-sm">None</p>
      )}
    </div>
  );
}

export function AuditLogDetailsDialog({
  log,
  open,
  onOpenChange,
}: AuditLogDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Audit entry</DialogTitle>
          <DialogDescription>
            {log
              ? `${log.action} on ${log.entityType} · ${formatDate(log.createdAt)}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {log ? (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Entity ID</dt>
                <dd className="font-mono text-xs break-all">{log.entityId}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Actor</dt>
                <dd>{log.userEmail ?? "System"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">IP address</dt>
                <dd>{log.ipAddress ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Time</dt>
                <dd>{new Date(log.createdAt).toLocaleString()}</dd>
              </div>
            </dl>
            <JsonBlock label="Previous values" value={log.oldValues} />
            <JsonBlock label="New values" value={log.newValues} />
            <JsonBlock label="Metadata" value={log.metadata} />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
