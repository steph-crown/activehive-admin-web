import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { IconPlus, IconTrash } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { formatDate } from "@/lib/utils";
import { useAddPromoCodeMutation, useRemovePromoCodeMutation } from "../services";
import type { PlanPromoCode, SubscriptionPlan } from "../types";

const schema = yup.object({
  code: yup
    .string()
    .trim()
    .required("Code is required")
    .matches(/^[A-Za-z0-9_-]+$/, "Letters, numbers, hyphens and underscores only"),
  discountType: yup
    .mixed<"percentage" | "fixed">()
    .oneOf(["percentage", "fixed"])
    .required(),
  discountValue: yup
    .number()
    .typeError("Enter a number")
    .min(0, "Cannot be negative")
    .required("Discount is required")
    .when("discountType", {
      is: "percentage",
      then: (s) => s.max(100, "A percentage cannot exceed 100"),
    }),
  validFrom: yup.string().required("Start date is required"),
  validUntil: yup
    .string()
    .required("End date is required")
    .test("after", "Must be after the start date", function (value) {
      const { validFrom } = this.parent as { validFrom?: string };
      return !value || !validFrom || value > validFrom;
    }),
  maxUses: yup
    .string()
    .default("")
    .test("whole", "Whole number of at least 1", (v) => !v || /^[1-9]\d*$/.test(v)),
});

type FormValues = yup.InferType<typeof schema>;

const defaults: FormValues = {
  code: "",
  discountType: "percentage",
  discountValue: 10,
  validFrom: "",
  validUntil: "",
  maxUses: "",
};

type PlanPromoCodesCardProps = { readonly plan: SubscriptionPlan };

export function PlanPromoCodesCard({ plan }: PlanPromoCodesCardProps) {
  const { showSuccess, showError } = useToast();
  const addMutation = useAddPromoCodeMutation();
  const removeMutation = useRemovePromoCodeMutation();
  const [addOpen, setAddOpen] = useState(false);
  const [removing, setRemoving] = useState<PlanPromoCode | null>(null);
  const codes = plan.promoCodes ?? [];

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: defaults,
  });

  const openAdd = () => {
    form.reset(defaults);
    setAddOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    try {
      await addMutation.mutateAsync({
        planId: plan.id,
        payload: {
          code: values.code,
          discountType: values.discountType,
          discountValue: values.discountValue,
          validFrom: new Date(`${values.validFrom}T00:00:00.000Z`).toISOString(),
          validUntil: new Date(`${values.validUntil}T23:59:59.999Z`).toISOString(),
          maxUses: values.maxUses ? Number(values.maxUses) : undefined,
        },
      });
      showSuccess("Promo code added", `${values.code.toUpperCase()} is now live.`);
      setAddOpen(false);
    } catch (error) {
      showError("Could not add promo code", getApiErrorMessage(error, "Please try again."));
    }
  };

  const handleRemove = async () => {
    if (!removing) return;
    try {
      await removeMutation.mutateAsync({ planId: plan.id, code: removing.code });
      showSuccess("Promo code removed", `${removing.code} was removed.`);
      setRemoving(null);
    } catch (error) {
      showError("Could not remove promo code", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle>Promo codes</CardTitle>
          <CardDescription>
            Discount codes gym owners and trainers can apply to this plan.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={openAdd}>
          <IconPlus className="size-4" />
          Add code
        </Button>
      </CardHeader>
      <CardContent className="text-sm">
        {codes.length === 0 ? (
          <p className="text-muted-foreground">No promo codes on this plan.</p>
        ) : (
          <ul className="divide-y">
            {codes.map((promo) => (
              <li key={promo.code} className="flex items-center justify-between gap-3 py-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium">{promo.code}</span>
                    <Badge variant={promo.isActive ? "default" : "secondary"}>
                      {promo.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {promo.discountType === "percentage"
                      ? `${promo.discountValue}% off`
                      : `${promo.discountValue} off`}
                    {" · "}
                    {formatDate(promo.validFrom)} to {formatDate(promo.validUntil)}
                    {" · "}
                    {promo.currentUses ?? 0}
                    {promo.maxUses ? ` / ${promo.maxUses}` : ""} used
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${promo.code}`}
                  onClick={() => setRemoving(promo)}
                >
                  <IconTrash className="text-destructive size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add promo code</DialogTitle>
            <DialogDescription>
              Codes are stored in upper case. Fixed discounts are in naira.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input placeholder="LAUNCH20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed amount</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="validFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid from</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="validUntil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid until</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="maxUses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum uses (optional)</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={addMutation.isPending}>
                  Add code
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={removing != null}
        onOpenChange={(open) => {
          if (!open && !removeMutation.isPending) setRemoving(null);
        }}
        title="Remove promo code"
        description="The code is deleted from this plan and can no longer be redeemed. Existing subscriptions are not affected."
        confirmLabel="Remove"
        confirmVariant="destructive"
        isLoading={removeMutation.isPending}
        onConfirm={handleRemove}
      >
        <p className="font-mono font-medium">{removing?.code}</p>
      </ConfirmDialog>
    </Card>
  );
}
