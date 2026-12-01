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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { useUpdateGymMutation } from "../services";
import type { Gym } from "../types";

const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  description: yup.string().default(""),
  email: yup.string().trim().email("Enter a valid email").default(""),
  phoneNumber: yup.string().trim().default(""),
  website: yup.string().trim().default(""),
  street: yup.string().trim().default(""),
  city: yup.string().trim().default(""),
  state: yup.string().trim().default(""),
  zipCode: yup.string().trim().default(""),
  country: yup.string().trim().default(""),
});

type FormValues = yup.InferType<typeof schema>;

const TEXT_FIELDS: Array<{
  name: Exclude<keyof FormValues, "description">;
  label: string;
}> = [
  { name: "name", label: "Gym name" },
  { name: "email", label: "Email" },
  { name: "phoneNumber", label: "Phone" },
  { name: "website", label: "Website" },
  { name: "street", label: "Street" },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "zipCode", label: "Zip code" },
  { name: "country", label: "Country" },
];

const valuesFromGym = (gym: Gym): FormValues => ({
  name: gym.name,
  description: gym.description ?? "",
  email: gym.email ?? "",
  phoneNumber: gym.phoneNumber ?? "",
  website: gym.website ?? "",
  street: gym.address?.street ?? "",
  city: gym.address?.city ?? "",
  state: gym.address?.state ?? "",
  zipCode: gym.address?.zipCode ?? "",
  country: gym.address?.country ?? "",
});

type EditGymDialogProps = {
  readonly gym: Gym | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

/** The API ignores empty values on update, so a field cannot be cleared from here. */
export function EditGymDialog({ gym, open, onOpenChange }: EditGymDialogProps) {
  const { showSuccess, showError } = useToast();
  const mutation = useUpdateGymMutation();
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: gym ? valuesFromGym(gym) : undefined,
  });

  useEffect(() => {
    if (open && gym) form.reset(valuesFromGym(gym));
  }, [open, gym, form]);

  const onSubmit = async (values: FormValues) => {
    if (!gym) return;
    const orUndefined = (v: string) => (v.trim() ? v.trim() : undefined);
    const hasAddress = [values.street, values.city, values.state, values.zipCode, values.country].some(
      (v) => v.trim(),
    );
    try {
      await mutation.mutateAsync({
        id: gym.id,
        payload: {
          name: values.name,
          description: orUndefined(values.description),
          email: orUndefined(values.email),
          phoneNumber: orUndefined(values.phoneNumber),
          website: orUndefined(values.website),
          // The API replaces the whole address object, so send every field.
          address: hasAddress
            ? {
                ...(gym.address as Record<string, unknown> | null),
                street: values.street,
                city: values.city,
                state: values.state,
                zipCode: values.zipCode,
                country: values.country,
              }
            : undefined,
        },
      });
      showSuccess("Gym updated", `${values.name} was saved.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not update gym", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit gym</DialogTitle>
          <DialogDescription>
            Update the gym&apos;s public details. Empty fields are left unchanged.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TEXT_FIELDS.map(({ name, label }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem className={name === "name" ? "sm:col-span-2" : undefined}>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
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
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
