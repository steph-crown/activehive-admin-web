import { useEffect, useState } from "react";

import { QueryError } from "@/components/molecules/query-error";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useSupportMessageQuery,
  useSupportReplyMutation,
  useSupportStatusMutation,
} from "../services";
import type { SupportMessageStatus } from "../types";
import { SUPPORT_STATUS_LABELS, senderName } from "./support-display";

const REPLY_MAX = 4000;

type Props = {
  readonly messageId: string | null;
  readonly onOpenChange: (open: boolean) => void;
};

export function SupportMessageDialog({ messageId, onOpenChange }: Props) {
  const { showSuccess, showError, showInfo } = useToast();
  const { data, isLoading, error, refetch } = useSupportMessageQuery(messageId);
  const statusMutation = useSupportStatusMutation();
  const replyMutation = useSupportReplyMutation();
  const [reply, setReply] = useState("");
  const [replyStatus, setReplyStatus] = useState<SupportMessageStatus>("resolved");

  useEffect(() => {
    setReply("");
    setReplyStatus("resolved");
  }, [messageId]);

  const changeStatus = async (status: SupportMessageStatus) => {
    if (!messageId) return;
    try {
      await statusMutation.mutateAsync({ id: messageId, status });
      showSuccess("Status updated", `Marked as ${SUPPORT_STATUS_LABELS[status].toLowerCase()}.`);
    } catch (err) {
      showError("Could not update status", getApiErrorMessage(err, "Please try again."));
    }
  };

  const sendReply = async () => {
    if (!messageId) return;
    const text = reply.trim();
    if (!text) return;
    try {
      const result = await replyMutation.mutateAsync({
        id: messageId,
        payload: { reply: text, status: replyStatus },
      });
      if (result.emailed) {
        showSuccess("Reply sent", "The reply was emailed and added as a notification.");
      } else {
        showInfo("Reply saved", "The reply was saved but the email could not be sent.");
      }
      setReply("");
    } catch (err) {
      showError("Could not send reply", getApiErrorMessage(err, "Please try again."));
    }
  };

  return (
    <Dialog open={messageId !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{data?.subject?.trim() || "Support message"}</DialogTitle>
          <DialogDescription>
            {data ? `From ${senderName(data)}` : "Loading message"}
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : error || !data ? (
          <QueryError
            error={error}
            title="Could not load message"
            onRetry={() => void refetch()}
          />
        ) : (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="capitalize">{data.type}</Badge>
              {data.category ? <Badge variant="secondary">{data.category}</Badge> : null}
              {data.rating != null ? <Badge variant="secondary">Rating {data.rating}/5</Badge> : null}
              <span className="text-muted-foreground">
                {new Date(data.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-muted-foreground">
              {data.contactEmail || data.user?.email || "No contact email"}
            </p>
            <div className="bg-muted/40 rounded-md border p-3 whitespace-pre-wrap">
              {data.message}
            </div>

            <div className="flex items-center gap-3">
              <Label htmlFor="support-status">Status</Label>
              <Select
                value={data.status}
                onValueChange={(v) => void changeStatus(v as SupportMessageStatus)}
                disabled={statusMutation.isPending}
              >
                <SelectTrigger id="support-status" className="w-[170px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SUPPORT_STATUS_LABELS) as SupportMessageStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{SUPPORT_STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {data.adminReply ? (
              <div className="space-y-1">
                <p className="font-medium">
                  Previous reply
                  {data.repliedAt ? (
                    <span className="text-muted-foreground font-normal">
                      {" "}· {new Date(data.repliedAt).toLocaleString()}
                    </span>
                  ) : null}
                </p>
                <div className="rounded-md border p-3 whitespace-pre-wrap">{data.adminReply}</div>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="support-reply">{data.adminReply ? "Send another reply" : "Reply"}</Label>
              <Textarea
                id="support-reply"
                value={reply}
                maxLength={REPLY_MAX}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a reply. It is emailed to the sender and shown as a notification."
                rows={4}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="reply-status" className="text-muted-foreground font-normal">
                    Then mark as
                  </Label>
                  <Select
                    value={replyStatus}
                    onValueChange={(v) => setReplyStatus(v as SupportMessageStatus)}
                  >
                    <SelectTrigger id="reply-status" className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(SUPPORT_STATUS_LABELS) as SupportMessageStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>{SUPPORT_STATUS_LABELS[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  onClick={() => void sendReply()}
                  disabled={!reply.trim()}
                  loading={replyMutation.isPending}
                >
                  Send reply
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
