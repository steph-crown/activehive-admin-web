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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
} from "../services";
import type { Specialty } from "../types";

const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  description: yup.string().trim().default(""),
  icon: yup.string().trim().default(""),
  displayOrder: yup
    .number()
    .typeError("Enter a whole number")
    .integer("Enter a whole number")
    .min(0, "Must be 0 or more")
    .required("Display order is required"),
  isActive: yup.boolean().required(),
});

type FormValues = yup.InferType<typeof schema>;

const EMPTY: FormValues = {
  name: "",
  description: "",
  icon: "",
  displayOrder: 0,
  isActive: true,
};

type SpecialtyFormDialogProps = {
  /** null = create a new specialty */
  specialty: Specialty | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SpecialtyFormDialog({
  specialty,
  open,
  onOpenChange,
}: Readonly<SpecialtyFormDialogProps>) {
  const { showSuccess, showError } = useToast();
  const create = useCreateSpecialtyMutation();
  const update = useUpdateSpecialtyMutation();
  const isPending = create.isPending || update.isPending;

  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      specialty
        ? {
            name: specialty.name,
            description: specialty.description ?? "",
            icon: specialty.icon ?? "",
            displayOrder: specialty.displayOrder,
            isActive: specialty.isActive,
          }
        : EMPTY,
    );
  }, [open, specialty, form]);

  const onSubmit = async (values: FormValues) => {
    const payload = {
      name: values.name,
      description: values.description || undefined,
      icon: values.icon || undefined,
      displayOrder: values.displayOrder,
      isActive: values.isActive,
    };
    try {
      if (specialty) {
        await update.mutateAsync({ id: specialty.id, payload });
      } else {
        await create.mutateAsync(payload);
      }
      showSuccess("Success", specialty ? "Specialty updated" : "Specialty created");
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Could not save the specialty."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{specialty ? "Edit specialty" : "New specialty"}</DialogTitle>
          <DialogDescription>
            Specialties are what trainers pick from when they register.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Yoga" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4 items-start">
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon (URL or id)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="displayOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display order</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="!mt-0">Active (selectable by trainers)</FormLabel>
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
              <Button type="submit" loading={isPending}>
                {specialty ? "Save changes" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
