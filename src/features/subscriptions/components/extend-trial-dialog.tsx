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
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useExtendTrialMutation } from "../services";

const schema = yup.object({
  additionalDays: yup
    .number()
    .typeError("Enter a number of days")
    .integer("Whole days only")
    .min(1, "At least 1 day")
    .max(365, "At most 365 days")
    .required("Days are required"),
});

type FormValues = yup.InferType<typeof schema>;

type ExtendTrialDialogProps = {
  readonly subscriptionId: string;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function ExtendTrialDialog({
  subscriptionId,
  open,
  onOpenChange,
}: ExtendTrialDialogProps) {
  const { showSuccess, showError } = useToast();
  const mutation = useExtendTrialMutation();
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { additionalDays: 7 },
  });

  useEffect(() => {
    if (open) form.reset({ additionalDays: 7 });
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      await mutation.mutateAsync({
        subscriptionId,
        additionalDays: values.additionalDays,
      });
      showSuccess("Trial extended", `Added ${values.additionalDays} day(s) to the trial.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not extend trial", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Extend trial</DialogTitle>
          <DialogDescription>
            Adds days to the end of the trial. An expired trial restarts from today.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="additionalDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional days</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} max={365} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={mutation.isPending}>
                Extend trial
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
