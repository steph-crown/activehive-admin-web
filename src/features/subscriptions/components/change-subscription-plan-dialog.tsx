import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { QueryError } from "@/components/molecules/query-error";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatPlanAmount } from "../lib/subscription-display";
import {
  useAdminSubscriptionPlansQuery,
  useSubscriptionActionMutation,
} from "../services";

const schema = yup.object({
  platformPlanId: yup.string().required("Choose a plan"),
  note: yup.string().trim().max(500, "At most 500 characters").default(""),
});

type FormValues = yup.InferType<typeof schema>;

type Props = {
  readonly subscriptionId: string;
  readonly planType: "gym_owner" | "trainer";
  readonly currentPlanId?: string | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

/** Moves a subscription to another active plan of the same type without billing. */
export function ChangeSubscriptionPlanDialog({
  subscriptionId,
  planType,
  currentPlanId,
  open,
  onOpenChange,
}: Props) {
  const { showSuccess, showError } = useToast();
  const mutation = useSubscriptionActionMutation();
  const { data: plans, isLoading, error, refetch } = useAdminSubscriptionPlansQuery(planType);
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { platformPlanId: "", note: "" },
  });

  useEffect(() => {
    if (open) form.reset({ platformPlanId: "", note: "" });
  }, [open, form]);

  const options = (plans ?? []).filter((p) => p.isActive && p.id !== currentPlanId);

  const onSubmit = async (v: FormValues) => {
    try {
      await mutation.mutateAsync({
        subscriptionId,
        input: {
          action: "change-plan",
          platformPlanId: v.platformPlanId,
          note: v.note || undefined,
        },
      });
      showSuccess("Plan changed", "The next renewal bills the new plan price.");
      onOpenChange(false);
    } catch (err) {
      showError("Could not change plan", getApiErrorMessage(err, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change plan</DialogTitle>
          <DialogDescription>
            Moves the subscription to another active plan of the same type. Nothing is
            billed now; the next renewal uses the new price.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <QueryError error={error} title="Could not load plans" onRetry={() => void refetch()} />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="platformPlanId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New plan</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={isLoading ? "Loading plans..." : "Select a plan"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {options.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} · {formatPlanAmount(p.price, p.billingPeriod)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!isLoading && options.length === 0 ? (
                      <p className="text-muted-foreground text-xs">No other active plans available.</p>
                    ) : null}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Note (optional)</FormLabel>
                    <FormControl><Textarea rows={2} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={mutation.isPending}>
                  Change plan
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
