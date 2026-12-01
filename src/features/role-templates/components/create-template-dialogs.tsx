import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  useCreatePermissionTemplateMutation,
  useCreateRoleTemplateMutation,
} from "../services";
import type { PermissionTemplate } from "../types";

type DialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

const permissionSchema = yup.object({
  name: yup.string().trim().required("Name is required"),
  code: yup
    .string()
    .trim()
    .required("Code is required")
    .matches(/^[a-z0-9_.:-]+$/, "Use lowercase letters, numbers, underscores, dots, colons and hyphens"),
  description: yup.string().default(""),
});
type PermissionValues = yup.InferType<typeof permissionSchema>;

export function CreatePermissionTemplateDialog({ open, onOpenChange }: DialogProps) {
  const { showSuccess, showError } = useToast();
  const mutation = useCreatePermissionTemplateMutation();
  const form = useForm<PermissionValues>({
    resolver: yupResolver(permissionSchema),
    defaultValues: { name: "", code: "", description: "" },
  });

  useEffect(() => {
    if (open) form.reset({ name: "", code: "", description: "" });
  }, [open, form]);

  const onSubmit = async (values: PermissionValues) => {
    try {
      await mutation.mutateAsync({
        name: values.name,
        code: values.code,
        description: values.description.trim() || undefined,
      });
      showSuccess("Permission template created", `${values.name} was saved.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not create permission template", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create permission template</DialogTitle>
          <DialogDescription>
            Permission templates can be bundled into role templates for gym owners.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {(["name", "code", "description"] as const).map((name) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="capitalize">
                      {name === "description" ? "Description (optional)" : name}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={mutation.isPending}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

const roleSchema = yup.object({
  name: yup.string().trim().required("Name is required"),
  description: yup.string().default(""),
  permissionCodes: yup.array(yup.string().required()).default([]),
});
type RoleValues = yup.InferType<typeof roleSchema>;

type CreateRoleTemplateDialogProps = DialogProps & {
  readonly permissions: readonly PermissionTemplate[];
};

export function CreateRoleTemplateDialog({
  open,
  onOpenChange,
  permissions,
}: CreateRoleTemplateDialogProps) {
  const { showSuccess, showError } = useToast();
  const mutation = useCreateRoleTemplateMutation();
  const form = useForm<RoleValues>({
    resolver: yupResolver(roleSchema),
    defaultValues: { name: "", description: "", permissionCodes: [] },
  });

  useEffect(() => {
    if (open) form.reset({ name: "", description: "", permissionCodes: [] });
  }, [open, form]);

  const onSubmit = async (values: RoleValues) => {
    try {
      await mutation.mutateAsync({
        name: values.name,
        description: values.description.trim() || undefined,
        permissionCodes: values.permissionCodes,
      });
      showSuccess("Role template created", `${values.name} was saved.`);
      onOpenChange(false);
    } catch (error) {
      showError("Could not create role template", getApiErrorMessage(error, "Please try again."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create role template</DialogTitle>
          <DialogDescription>Choose the permissions this role includes.</DialogDescription>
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
                    <Input {...field} />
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
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="permissionCodes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Permissions</FormLabel>
                  {permissions.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                      No permission templates yet. Create one first.
                    </p>
                  ) : (
                    <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-3">
                      {permissions.map((permission) => {
                        const selected = (field.value ?? []).includes(permission.code);
                        return (
                          <label key={permission.id} className="flex items-center gap-2 text-sm">
                            <Checkbox
                              checked={selected}
                              onCheckedChange={(checked) => {
                                const current = field.value ?? [];
                                field.onChange(
                                  checked
                                    ? [...current, permission.code]
                                    : current.filter((c) => c !== permission.code),
                                );
                              }}
                            />
                            <span>{permission.name}</span>
                            <span className="text-muted-foreground font-mono text-xs">
                              {permission.code}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={mutation.isPending}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
