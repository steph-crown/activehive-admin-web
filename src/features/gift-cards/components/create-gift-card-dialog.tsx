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
import { Textarea } from "@/components/ui/textarea";
import { useLocationsQuery } from "@/features/locations/services";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useCreateGiftCardMutation } from "../services";

const ANY_LOCATION = "any";

const DURATION_OPTIONS = [
  { value: "1_month", label: "1 month" },
  { value: "3_months", label: "3 months" },
  { value: "6_months", label: "6 months" },
  { value: "12_months", label: "12 months" },
];

const schema = yup.object({
  recipientEmail: yup.string().trim().email("Enter a valid email").required("Recipient email is required"),
  amount: yup
    .number()
    .typeError("Enter an amount")
    .min(1, "Amount must be at least 1")
    .test("decimals", "At most 2 decimal places", (v) =>
      v == null ? true : Math.round(v * 100) / 100 === v,
    )
    .required("Amount is required"),
  duration: yup.string().required("Choose a duration"),
  locationId: yup.string().default(ANY_LOCATION),
  message: yup.string().trim().max(1000, "At most 1000 characters").default(""),
});

type FormValues = yup.InferType<typeof schema>;

const EMPTY: FormValues = {
  recipientEmail: "",
  amount: 0,
  duration: "1_month",
  locationId: ANY_LOCATION,
  message: "",
};

type Props = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function CreateGiftCardDialog({ open, onOpenChange }: Props) {
  const { showSuccess, showError } = useToast();
  const mutation = useCreateGiftCardMutation();
  const locationsQuery = useLocationsQuery({ limit: 100 });
  const form = useForm<FormValues>({ resolver: yupResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) form.reset(EMPTY);
  }, [open, form]);

  const onSubmit = async (v: FormValues) => {
    try {
      const card = await mutation.mutateAsync({
        recipientEmail: v.recipientEmail,
        amount: v.amount,
        duration: v.duration,
        ...(v.locationId !== ANY_LOCATION ? { locationId: v.locationId } : {}),
        ...(v.message ? { message: v.message } : {}),
      });
      showSuccess("Gift card created", `Code ${card.code} is active.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not create gift card", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New gift card</DialogTitle>
          <DialogDescription>
            Issued by an admin: active immediately, with no payment behind it.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="recipientEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient email</FormLabel>
                  <FormControl><Input type="email" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (NGN)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min={1} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Membership duration</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {DURATION_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="locationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location (optional)</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value={ANY_LOCATION}>Any location</SelectItem>
                      {(locationsQuery.data?.data ?? []).map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          {l.locationName}{l.gym?.name ? ` · ${l.gym.name}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message (optional)</FormLabel>
                  <FormControl><Textarea rows={3} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={mutation.isPending}>Create gift card</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
