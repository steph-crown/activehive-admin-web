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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocationsQuery } from "@/features/locations/services";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { dayToIso } from "../lib/display";
import { useCreateSettlementMutation } from "../services";

const schema = yup.object({
  locationId: yup.string().required("Select a location"),
  periodStart: yup.string().required("Start date is required"),
  periodEnd: yup
    .string()
    .required("End date is required")
    .test("after-start", "End date must be on or after the start date", function (value) {
      const start = this.parent.periodStart as string | undefined;
      return !start || !value || value >= start;
    }),
});

type FormValues = yup.InferType<typeof schema>;

type CreateSettlementDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateSettlementDialog({
  open,
  onOpenChange,
}: Readonly<CreateSettlementDialogProps>) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useCreateSettlementMutation();
  const { data: locations } = useLocationsQuery({ page: 1, limit: 100 });

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { locationId: "", periodStart: "", periodEnd: "" },
  });

  useEffect(() => {
    if (open) form.reset({ locationId: "", periodStart: "", periodEnd: "" });
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      const settlement = await mutateAsync({
        locationId: values.locationId,
        periodStart: dayToIso(values.periodStart, false),
        periodEnd: dayToIso(values.periodEnd, true),
        settlementType: "manual",
      });
      showSuccess(
        "Settlement created",
        `${settlement.settlementReference} is pending. Nothing is paid out until you process it.`,
      );
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not create the settlement."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Create settlement</DialogTitle>
          <DialogDescription>
            Batches the location&apos;s completed, unsettled payments for the
            period into a pending settlement. This does not move any money; you
            confirm the payout separately.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="locationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(locations?.data ?? []).map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.locationName}
                          {loc.gym ? ` (${loc.gym.name})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 items-start gap-4">
              <FormField
                control={form.control}
                name="periodStart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period start</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="periodEnd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period end</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isPending}>
                Create settlement
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
