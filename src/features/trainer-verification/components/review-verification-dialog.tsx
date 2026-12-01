import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useReviewVerificationMutation } from "../services";
import { getTrainerName } from "../lib/display";
import type { TrainerVerification } from "../types";

export type ReviewDecision = "approved" | "rejected";

type FormValues = { reason: string };

type ReviewVerificationDialogProps = {
  verification: TrainerVerification | null;
  decision: ReviewDecision | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ReviewVerificationDialog({
  verification,
  decision,
  open,
  onOpenChange,
}: Readonly<ReviewVerificationDialogProps>) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useReviewVerificationMutation();
  const isReject = decision === "rejected";

  const schema = yup.object({
    reason: isReject
      ? yup.string().trim().required("A rejection reason is required")
      : yup.string().trim().default(""),
  });

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    if (open) form.reset({ reason: "" });
  }, [open, decision, form]);

  if (!verification || !decision) return null;

  const onSubmit = async (values: FormValues) => {
    const reason = values.reason.trim();
    try {
      await mutateAsync({
        id: verification.id,
        payload: isReject
          ? { status: "rejected", rejectionReason: reason, adminComments: reason }
          : {
              status: "approved",
              ...(reason ? { adminComments: reason } : {}),
            },
      });
      showSuccess(
        isReject ? "Verification rejected" : "Verification approved",
        `${getTrainerName(verification)} has been notified.`,
      );
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not save the review."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            {isReject ? "Reject verification" : "Approve verification"}
          </DialogTitle>
          <DialogDescription>
            {isReject
              ? `${getTrainerName(verification)} will be emailed the reason and must resubmit documents. They stay hidden from members.`
              : `${getTrainerName(verification)} will become visible to members and a payout virtual account is created for them if they do not have one.`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {isReject ? "Rejection reason" : "Comments (optional)"}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder={
                        isReject
                          ? "Explain what is wrong with the documents"
                          : "Optional note"
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={isReject ? "destructive" : "default"}
                loading={isPending}
              >
                {isReject ? "Reject" : "Approve"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
