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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import {
  useCreatePaymentAccountMutation,
  useUpdatePaymentAccountMutation,
} from "../services";
import type { AccountType, PaymentAccount, PaymentAccountDetails } from "../types";

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  bank_account: "Bank account",
  mobile_money: "Mobile money",
  payment_gateway: "Payment gateway",
};

const requiredFor = (type: AccountType, message: string) =>
  yup
    .string()
    .trim()
    .ensure()
    .when("accountType", {
      is: type,
      then: (s) => s.required(message),
    });

const schema = yup.object({
  name: yup.string().trim().required("Name is required"),
  accountType: yup
    .mixed<AccountType>()
    .oneOf(["bank_account", "mobile_money", "payment_gateway"])
    .required(),
  bankName: requiredFor("bank_account", "Bank name is required"),
  accountName: requiredFor("bank_account", "Account name is required"),
  accountNumber: requiredFor("bank_account", "Account number is required"),
  routingNumber: yup.string().trim().default(""),
  swiftCode: yup.string().trim().default(""),
  provider: requiredFor("mobile_money", "Provider is required"),
  phoneNumber: requiredFor("mobile_money", "Phone number is required"),
  gatewayName: requiredFor("payment_gateway", "Gateway name is required"),
  gatewayAccountId: requiredFor("payment_gateway", "Gateway account ID is required"),
  isDefault: yup.boolean().required(),
  notes: yup.string().trim().default(""),
});

type FormValues = yup.InferType<typeof schema>;

const EMPTY: FormValues = {
  name: "",
  accountType: "bank_account",
  bankName: "",
  accountName: "",
  accountNumber: "",
  routingNumber: "",
  swiftCode: "",
  provider: "",
  phoneNumber: "",
  gatewayName: "",
  gatewayAccountId: "",
  isDefault: false,
  notes: "",
};

function buildDetails(values: FormValues): PaymentAccountDetails {
  const pick = (entries: [string, string][]): PaymentAccountDetails =>
    Object.fromEntries(entries.filter(([, v]) => v !== ""));
  switch (values.accountType) {
    case "bank_account":
      return pick([
        ["bankName", values.bankName],
        ["accountName", values.accountName],
        ["accountNumber", values.accountNumber],
        ["routingNumber", values.routingNumber],
        ["swiftCode", values.swiftCode],
      ]);
    case "mobile_money":
      return pick([
        ["provider", values.provider],
        ["phoneNumber", values.phoneNumber],
        ["accountName", values.accountName],
      ]);
    default:
      return pick([
        ["gatewayName", values.gatewayName],
        ["gatewayAccountId", values.gatewayAccountId],
      ]);
  }
}

function accountToValues(account: PaymentAccount): FormValues {
  const d = account.accountDetails;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    name: account.name,
    accountType: account.accountType,
    bankName: str(d.bankName),
    accountName: str(d.accountName),
    accountNumber: str(d.accountNumber),
    routingNumber: str(d.routingNumber),
    swiftCode: str(d.swiftCode),
    provider: str(d.provider),
    phoneNumber: str(d.phoneNumber),
    gatewayName: str(d.gatewayName),
    gatewayAccountId: str(d.gatewayAccountId),
    isDefault: account.isDefault,
    notes: account.notes ?? "",
  };
}

type TextFieldName = Exclude<keyof FormValues, "accountType" | "isDefault">;

type CreatePaymentAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set the dialog edits this account instead of creating one. */
  account?: PaymentAccount | null;
};

export function CreatePaymentAccountDialog({
  open,
  onOpenChange,
  account = null,
}: Readonly<CreatePaymentAccountDialogProps>) {
  const { showSuccess, showError } = useToast();
  const createMutation = useCreatePaymentAccountMutation();
  const updateMutation = useUpdatePaymentAccountMutation();
  const isEdit = account !== null;
  const isPending = createMutation.isPending || updateMutation.isPending;
  const form = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: EMPTY,
  });
  const accountType = form.watch("accountType");

  useEffect(() => {
    if (open) form.reset(account ? accountToValues(account) : EMPTY);
  }, [open, account, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (account) {
        await updateMutation.mutateAsync({
          id: account.id,
          payload: {
            name: values.name,
            accountType: values.accountType,
            accountDetails: buildDetails(values),
            notes: values.notes,
          },
        });
        showSuccess("Success", "Payment account updated");
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          accountType: values.accountType,
          accountDetails: buildDetails(values),
          isDefault: values.isDefault,
          notes: values.notes || undefined,
        });
        showSuccess("Success", "Payment account created");
      }
      onOpenChange(false);
    } catch (error) {
      showError(
        "Error",
        getApiErrorMessage(
          error,
          isEdit ? "Could not update the account." : "Could not create the account.",
        ),
      );
    }
  };

  const textField = (name: TextFieldName, label: string, placeholder?: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input placeholder={placeholder} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit payment account" : "New payment account"}</DialogTitle>
          <DialogDescription>
            Where the platform receives payments. API keys and secrets are not
            collected here.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {textField("name", "Account label", "Main business account")}
            <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((t) => (
                        <SelectItem key={t} value={t}>
                          {ACCOUNT_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {accountType === "bank_account" ? (
              <div className="grid grid-cols-2 items-start gap-4">
                {textField("bankName", "Bank name")}
                {textField("accountName", "Account name")}
                {textField("accountNumber", "Account number")}
                {textField("routingNumber", "Routing number (optional)")}
                {textField("swiftCode", "SWIFT code (optional)")}
              </div>
            ) : null}
            {accountType === "mobile_money" ? (
              <div className="grid grid-cols-2 items-start gap-4">
                {textField("provider", "Provider")}
                {textField("phoneNumber", "Phone number")}
                {textField("accountName", "Account name (optional)")}
              </div>
            ) : null}
            {accountType === "payment_gateway" ? (
              <div className="grid grid-cols-2 items-start gap-4">
                {textField("gatewayName", "Gateway name", "Paystack")}
                {textField("gatewayAccountId", "Gateway account ID")}
              </div>
            ) : null}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isEdit ? null : (
            <FormField
              control={form.control}
              name="isDefault"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-3">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Make this the default account</FormLabel>
                  </div>
                  {field.value ? (
                    <p className="text-muted-foreground text-xs">
                      The current default account will stop being the default.
                      Payers are directed to the default account.
                    </p>
                  ) : null}
                </FormItem>
              )}
            />
            )}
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
                {isEdit ? "Save changes" : "Create account"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
