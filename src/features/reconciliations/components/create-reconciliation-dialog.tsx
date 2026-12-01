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
import { dayToIso } from "@/features/settlements/lib/display";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useCreateReconciliationMutation } from "../services";

const schema = yup.object({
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

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function CreateReconciliationDialog({ open, onOpenChange }: Readonly<Props>) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync, isPending } = useCreateReconciliationMutation();
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { periodStart: "", periodEnd: "" },
  });

  useEffect(() => {
    if (open) form.reset({ periodStart: "", periodEnd: "" });
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      const rec = await mutateAsync({
        periodStart: dayToIso(values.periodStart, false),
        periodEnd: dayToIso(values.periodEnd, true),
        reconciliationType: "on_demand",
      });
      showSuccess("Reconciliation created", `${rec.reconciliationReference} is pending. Run it from the table.`);
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not create the reconciliation."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>New reconciliation</DialogTitle>
          <DialogDescription>
            Platform-wide, compares our records with the gateway for the period.
            It is created as pending and only runs when you start it.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" loading={isPending}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
