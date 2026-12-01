import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useSubscriptionActionMutation } from "../services";

export type SubscriptionActionKind =
  | "cancel"
  | "suspend"
  | "reactivate"
  | "activate"
  | "comp";

type FormValues = {
  reason: string;
  note: string;
  immediate: boolean;
  endDate: string;
  paymentReference: string;
  days: number | string;
};

const EMPTY: FormValues = {
  reason: "",
  note: "",
  immediate: false,
  endDate: "",
  paymentReference: "",
  days: 30,
};

const base: Record<keyof FormValues, yup.AnySchema> = {
  reason: yup.string().trim().max(500, "At most 500 characters").default(""),
  note: yup.string().trim().max(500, "At most 500 characters").default(""),
  immediate: yup.boolean().default(false),
  endDate: yup.string().default(""),
  paymentReference: yup.string().trim().default(""),
  days: yup.mixed<number | string>().default(30),
};

function buildSchema(kind: SubscriptionActionKind): yup.ObjectSchema<FormValues> {
  const shape = { ...base };
  if (kind === "suspend" || kind === "comp") {
    shape.reason = yup
      .string()
      .trim()
      .required("A reason is required")
      .max(500, "At most 500 characters");
  }
  if (kind === "activate") {
    shape.paymentReference = yup
      .string()
      .trim()
      .required("A payment reference is required")
      .max(120, "At most 120 characters");
  }
  if (kind === "comp") {
    shape.days = yup
      .mixed<number | string>()
      .test("days", "Enter whole days between 1 and 730", (v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 730;
      })
      .default(30);
  }
  return yup.object(shape) as unknown as yup.ObjectSchema<FormValues>;
}

const COPY: Record<
  SubscriptionActionKind,
  { title: string; description: string; confirm: string; success: string; destructive?: boolean }
> = {
  cancel: {
    title: "Cancel subscription",
    description:
      "By default access continues until the paid period ends. Tick immediate to end access now.",
    confirm: "Cancel subscription",
    success: "Subscription cancelled.",
    destructive: true,
  },
  suspend: {
    title: "Suspend subscription",
    description: "Blocks access and switches off auto-renew until it is reactivated.",
    confirm: "Suspend",
    success: "Subscription suspended.",
    destructive: true,
  },
  reactivate: {
    title: "Reactivate subscription",
    description:
      "Returns a suspended, cancelled or expired subscription to active. If the paid period has ended, enter a new end date.",
    confirm: "Reactivate",
    success: "Subscription reactivated.",
  },
  activate: {
    title: "Activate with payment reference",
    description:
      "Records an offline payment (bank transfer or cash) and starts a full paid period from today.",
    confirm: "Activate",
    success: "Subscription activated.",
  },
  comp: {
    title: "Comp days",
    description:
      "Grants free days after the current end date (or from today). Marks the subscription complimentary and turns off auto-renew.",
    confirm: "Grant days",
    success: "Complimentary days granted.",
  },
};

type Props = {
  readonly subscriptionId: string;
  readonly kind: SubscriptionActionKind | null;
  readonly onOpenChange: (open: boolean) => void;
};

export function SubscriptionActionDialog({ subscriptionId, kind, onOpenChange }: Props) {
  const { showSuccess, showError } = useToast();
  const mutation = useSubscriptionActionMutation();
  const schema = useMemo(() => buildSchema(kind ?? "cancel"), [kind]);
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (kind) form.reset(EMPTY);
  }, [kind, form]);

  if (!kind) return null;
  const copy = COPY[kind];

  const onSubmit = async (v: FormValues) => {
    const reason = v.reason || undefined;
    const note = v.note || undefined;
    try {
      switch (kind) {
        case "cancel":
          await mutation.mutateAsync({
            subscriptionId,
            input: { action: "cancel", reason, immediate: v.immediate },
          });
          break;
        case "suspend":
          await mutation.mutateAsync({
            subscriptionId,
            input: { action: "suspend", reason: v.reason },
          });
          break;
        case "reactivate":
          await mutation.mutateAsync({
            subscriptionId,
            input: { action: "reactivate", endDate: v.endDate || undefined, note },
          });
          break;
        case "activate":
          await mutation.mutateAsync({
            subscriptionId,
            input: { action: "activate", paymentReference: v.paymentReference, note },
          });
          break;
        case "comp":
          await mutation.mutateAsync({
            subscriptionId,
            input: { action: "comp", days: Number(v.days), reason: v.reason },
          });
          break;
      }
      showSuccess("Done", copy.success);
      onOpenChange(false);
    } catch (error) {
      showError("Action failed", getApiErrorMessage(error, "Please try again."));
    }
  };

  const reasonLabel =
    kind === "cancel" ? "Reason (optional)" : "Reason";

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {kind === "activate" ? (
              <FormField
                control={form.control}
                name="paymentReference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment reference</FormLabel>
                    <FormControl><Input {...field} placeholder="Transfer or receipt reference" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            {kind === "comp" ? (
              <FormField
                control={form.control}
                name="days"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Days (1 to 730)</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} max={730} {...field} value={String(field.value ?? "")} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            {kind === "reactivate" ? (
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New end date (if the period has ended)</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            {kind === "cancel" || kind === "suspend" || kind === "comp" ? (
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{reasonLabel}</FormLabel>
                    <FormControl><Textarea rows={3} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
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
            )}
            {kind === "cancel" ? (
              <FormField
                control={form.control}
                name="immediate"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
                    </FormControl>
                    <FormLabel className="font-normal">End access immediately</FormLabel>
                  </FormItem>
                )}
              />
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Back
              </Button>
              <Button
                type="submit"
                variant={copy.destructive ? "destructive" : "default"}
                loading={mutation.isPending}
              >
                {copy.confirm}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
