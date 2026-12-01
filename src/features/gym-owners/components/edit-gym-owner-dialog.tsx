import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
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
import { useToast } from "@/hooks/use-toast";
import { changedPhoneOrUndefined, yupPhoneEditable } from "@/lib/phone";
import { useUpdateGymOwnerMutation } from "../services";
import type { GymOwner } from "../types";

const editGymOwnerSchema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  phoneNumber: yupPhoneEditable(),
});

type EditGymOwnerFormValues = yup.InferType<typeof editGymOwnerSchema>;

type EditGymOwnerDialogProps = {
  owner: GymOwner | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditGymOwnerDialog({
  owner,
  open,
  onOpenChange,
}: EditGymOwnerDialogProps) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync: updateGymOwner, isPending } =
    useUpdateGymOwnerMutation();

  const form = useForm<EditGymOwnerFormValues>({
    resolver: yupResolver(editGymOwnerSchema),
    context: { originalPhone: owner?.phoneNumber ?? "" },
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
    },
  });

  useEffect(() => {
    if (open && owner) {
      form.reset({
        email: owner.email,
        firstName: owner.firstName,
        lastName: owner.lastName,
        phoneNumber: owner.phoneNumber ?? "",
      });
    }
  }, [open, owner, form]);

  const onSubmit = async (values: EditGymOwnerFormValues) => {
    if (!owner) return;

    try {
      await updateGymOwner({
        id: owner.id,
        payload: {
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
          phoneNumber: changedPhoneOrUndefined(
            values.phoneNumber,
            owner.phoneNumber,
          ),
        },
      });
      showSuccess("Success", "Gym owner updated successfully");
      onOpenChange(false);
    } catch (error) {
      showError("Error", getApiErrorMessage(error, "Failed to update gym owner. Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Gym Owner</DialogTitle>
          <DialogDescription>Update gym owner details.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4 items-start">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="owner@activehive.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <PhoneInput
                      placeholder="Enter phone number"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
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
              <Button type="submit" loading={isPending}>
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
