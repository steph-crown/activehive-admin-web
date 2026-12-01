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
import { useAuthStore } from "@/store/auth.store";
import { useIsSuperAdmin } from "@/hooks/use-is-super-admin";
import { useToast } from "@/hooks/use-toast";
import { changedPhoneOrUndefined, yupPhoneEditable } from "@/lib/phone";
import { useUpdateAdminMutation } from "../services";
import type { Admin } from "../types";

const editAdminSchema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  phoneNumber: yupPhoneEditable(),
});

type EditAdminFormValues = yup.InferType<typeof editAdminSchema>;

type EditAdminDialogProps = {
  admin: Admin | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditAdminDialog({
  admin,
  open,
  onOpenChange,
}: EditAdminDialogProps) {
  const { showSuccess, showError } = useToast();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isSelf = admin?.id === currentUserId;
  const viewerIsSuperAdmin = useIsSuperAdmin();
  const canEditEmail = isSelf || viewerIsSuperAdmin;
  const { mutateAsync: updateAdmin, isPending } = useUpdateAdminMutation();

  const form = useForm<EditAdminFormValues>({
    resolver: yupResolver(editAdminSchema),
    context: { originalPhone: admin?.phoneNumber ?? "" },
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
    },
  });

  useEffect(() => {
    if (open && admin) {
      form.reset({
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        phoneNumber: admin.phoneNumber ?? "",
      });
    }
  }, [open, admin, form]);

  const onSubmit = async (values: EditAdminFormValues) => {
    if (!admin) return;

    try {
      await updateAdmin({
        id: admin.id,
        payload: {
          // Another admin's email can only be changed by a super admin (403 otherwise).
          ...(canEditEmail && values.email !== admin.email ? { email: values.email } : {}),
          firstName: values.firstName,
          lastName: values.lastName,
          phoneNumber: changedPhoneOrUndefined(
            values.phoneNumber,
            admin.phoneNumber,
          ),
        },
      });
      showSuccess("Success", "Admin updated successfully");
      onOpenChange(false);
    } catch (error) {
      showError(
        "Error",
        getApiErrorMessage(error, "Failed to update admin. Please try again."),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Admin</DialogTitle>
          <DialogDescription>Update admin user details.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4  items-start">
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
                      placeholder="admin@activehive.com"
                      {...field}
                      disabled={!canEditEmail}
                    />
                  </FormControl>
                  {!canEditEmail && (
                    <p className="text-muted-foreground text-xs">
                      Only a super admin can change another admin&apos;s email or password.
                    </p>
                  )}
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
