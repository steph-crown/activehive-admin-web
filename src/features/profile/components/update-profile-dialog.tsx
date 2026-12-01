import { useEffect, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { IconCalendar } from "@tabler/icons-react";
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
import { PhoneInput } from "@/components/ui/phone-input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { yupPhoneOptional } from "@/lib/phone";
import { useUpdateProfileMutation } from "../services";
import type { Profile, ProfileAddress, UpdateProfilePayload } from "../types";

const IMAGE_URL_PATTERN = /^https?:\/\/\S+$/i;

function buildProfileSchema(hadDateOfBirth: boolean) {
  return yup.object({
    firstName: yup.string().trim().required("First name is required"),
    lastName: yup.string().trim().required("Last name is required"),
    phoneNumber: yupPhoneOptional(),
    dateOfBirth: yup
      .string()
      .default("")
      .test(
        "not-future",
        "Date of birth cannot be in the future",
        (value) => !value || new Date(value).getTime() <= Date.now(),
      )
      .test(
        "not-cleared",
        "Date of birth cannot be removed once it is set",
        (value) => !hadDateOfBirth || Boolean(value),
      ),
    bio: yup.string().default(""),
    profileImage: yup
      .string()
      .default("")
      .test(
        "image-url",
        "Enter a valid image URL starting with http:// or https://",
        (value) => !value?.trim() || IMAGE_URL_PATTERN.test(value.trim()),
      ),
    address: yup.object({
      street: yup.string().default(""),
      city: yup.string().default(""),
      state: yup.string().default(""),
      zipCode: yup.string().default(""),
      country: yup.string().default(""),
    }),
  });
}

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return iso.slice(0, 10);
  } catch {
    return "";
  }
}

type UpdateProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: Profile | null;
};

type FormValues = yup.InferType<ReturnType<typeof buildProfileSchema>>;

export function UpdateProfileDialog({
  open,
  onOpenChange,
  profile,
}: UpdateProfileDialogProps) {
  const { showSuccess, showError } = useToast();
  const { mutateAsync: updateProfile, isPending } = useUpdateProfileMutation();

  const schema = useMemo(
    () => buildProfileSchema(Boolean(profile?.dateOfBirth)),
    [profile?.dateOfBirth],
  );

  const form = useForm<FormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: {
      firstName: "",
      lastName: "",
      phoneNumber: "",
      dateOfBirth: "",
      bio: "",
      profileImage: "",
      address: {},
    },
  });

  useEffect(() => {
    if (open && profile) {
      const addr = (profile.address as ProfileAddress | null) ?? {};
      form.reset({
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        phoneNumber: profile.phoneNumber ?? "",
        dateOfBirth: toDateInputValue(profile.dateOfBirth ?? null),
        bio: (profile.bio as string) ?? "",
        profileImage: profile.profileImage ?? "",
        address: {
          street: addr.street ?? "",
          city: addr.city ?? "",
          state: addr.state ?? "",
          zipCode: addr.zipCode ?? "",
          country: addr.country ?? "",
        },
      });
    }
  }, [open, profile, form]);

  const onSubmit = async (data: FormValues) => {
    try {
      // Empty strings are sent on purpose so a cleared field is cleared on
      // the server instead of being left unchanged.
      const payload: UpdateProfilePayload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phoneNumber: data.phoneNumber ?? "",
        bio: data.bio ?? "",
        profileImage: data.profileImage?.trim() ?? "",
        address: data.address,
        ...(data.dateOfBirth
          ? { dateOfBirth: new Date(data.dateOfBirth).toISOString() }
          : {}),
      };
      await updateProfile(payload);
      showSuccess("Success", "Profile updated successfully");
      onOpenChange(false);
    } catch (err) {
      showError("Error", getApiErrorMessage(err, "Failed to update profile."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update Profile</DialogTitle>
          <DialogDescription>Update your profile information</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 max-h-[70vh] overflow-y-auto"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="First name" {...field} />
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
                      <Input placeholder="Last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <IconCalendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        type="date"
                        className="pl-9"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <textarea
                      placeholder="Tell us about yourself"
                      className={cn(
                        "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      )}
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="profileImage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Profile Image URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/image.jpg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-4 rounded-lg border p-4">
              <p className="text-sm font-medium">Address</p>
              <div className="grid gap-4">
                <FormField
                  control={form.control}
                  name="address.street"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street</FormLabel>
                      <FormControl>
                        <Input placeholder="Street" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="address.city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="City" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input placeholder="State" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="address.zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Zip Code</FormLabel>
                        <FormControl>
                          <Input placeholder="Zip code" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address.country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <FormControl>
                          <Input placeholder="Country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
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
                Update Profile
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
