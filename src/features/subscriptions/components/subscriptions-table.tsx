 
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "@/lib/get-api-error-message";
import { type ColumnDef } from "@tanstack/react-table";
import {
  IconCircleCheckFilled,
  IconDotsVertical,
  IconLoader,
} from "@tabler/icons-react";
import { Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table/data-table";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import {
  formatPlanAmount,
  hasRealTrial,
} from "../lib/subscription-display";
import type { SubscriptionPlan } from "../types";
import type { Subscription } from "../types";
import { useRenewSubscriptionMutation } from "../services";
import type { RenewSubscriptionResult } from "../services/api";

function isExpiredSubscriptionStatus(status: string): boolean {
  return status?.trim().toLowerCase() === "expired";
}

function PlanCell({ plan, fallback }: { plan: SubscriptionPlan | null; fallback: string | null }) {
  const name = plan?.name ?? fallback;
  if (!name) return <span className="text-muted-foreground">—</span>;

  const badge = (
    <Badge variant="outline" className="text-muted-foreground cursor-default px-1.5">
      {name}
    </Badge>
  );

  if (!plan) return badge;

  const priceStr = formatPlanAmount(plan.price, plan.billingPeriod);
  const limits = [
    plan.maxStaff != null ? `${plan.maxStaff} staff` : null,
    plan.maxLocations != null ? `${plan.maxLocations} location${plan.maxLocations === 1 ? "" : "s"}` : null,
    plan.maxClassesPerMonth != null ? `${plan.maxClassesPerMonth} classes/mo` : null,
  ].filter(Boolean);

  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent
        side="right"
        className="bg-popover text-popover-foreground border shadow-md w-56 space-y-2 rounded-md p-3 text-xs"
      >
        <p className="font-semibold text-sm">{plan.name}</p>
        <p className="text-muted-foreground">
          {priceStr} · {plan.planType.replace("_", " ")}
        </p>
        {plan.description && (
          <p className="text-muted-foreground line-clamp-2">{plan.description}</p>
        )}
        {limits.length > 0 && (
          <p className="text-muted-foreground">Limits: {limits.join(", ")}</p>
        )}
        {(plan.featureFlags ?? []).length > 0 && (
          <p className="text-muted-foreground">
            Flags: {(plan.featureFlags ?? []).join(", ")}
          </p>
        )}
        {plan.trialDays != null && plan.trialDays > 0 && (
          <p className="text-muted-foreground">{plan.trialDays}-day trial</p>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

const baseColumns: ColumnDef<Subscription>[] = [
  {
    accessorKey: "gym",
    header: "Gym",
    cell: ({ row }) => {
      const gym = row.original.gym;
      if (!gym) return <span className="text-muted-foreground">—</span>;
      return <div className="font-medium">{gym.name}</div>;
    },
  },
  {
    accessorKey: "gymOwner",
    header: "Owner / Trainer",
    cell: ({ row }) => {
      const owner = row.original.gymOwner;
      if (!owner) {
        const trainer = row.original.trainer;
        if (trainer) {
          return (
            <div>
              {trainer.firstName} {trainer.lastName}{" "}
              <span className="text-muted-foreground text-xs">(trainer)</span>
            </div>
          );
        }
        if (row.original.trainerId) {
          return <span className="text-muted-foreground text-sm">Trainer</span>;
        }
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <div>
          {owner.firstName} {owner.lastName}
        </div>
      );
    },
  },
  {
    accessorKey: "platformPlan",
    header: "Plan",
    cell: ({ row }) => (
      <PlanCell plan={row.original.platformPlan} fallback={row.original.plan} />
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant="outline"
          className="text-muted-foreground px-1.5 capitalize"
        >
          {status === "active" ? (
            <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" />
          ) : (
            <IconLoader />
          )}
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "monthlyPrice",
    header: "Amount",
    cell: ({ row }) => {
      const sub = row.original;
      const money = formatMoneyDisplayAsNgn(sub.monthlyPrice);
      const period = sub.platformPlan?.billingPeriod;
      return (
        <div className="text-sm">
          {money}
          {money !== "—" && period ? (
            <span className="text-muted-foreground"> / {period}</span>
          ) : null}
        </div>
      );
    },
  },
  {
    accessorKey: "trialEndDate",
    header: "Trial Ends",
    cell: ({ row }) => {
      const { trialStartDate, trialEndDate } = row.original;
      if (!hasRealTrial(trialStartDate, trialEndDate)) {
        return <span className="text-muted-foreground">—</span>;
      }
      return <div className="text-sm">{formatDate(trialEndDate as string)}</div>;
    },
  },
  {
    accessorKey: "subscriptionEndDate",
    header: "Subscription Ends",
    cell: ({ row }) => {
      const date = row.original.subscriptionEndDate;
      if (!date) return <span className="text-muted-foreground">—</span>;
      return <div className="text-sm">{formatDate(date)}</div>;
    },
  },
  {
    accessorKey: "autoRenew",
    header: "Auto Renew",
    cell: ({ row }) => (
      <Badge variant={row.original.autoRenew ? "default" : "secondary"}>
        {row.original.autoRenew ? "Yes" : "No"}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      return (
        <div className="text-sm">{formatDate(row.original.createdAt)}</div>
      );
    },
  },
];

type SubscriptionsTableProps = {
  data: Subscription[];
  pageIndex?: number;
  pageCount?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function SubscriptionsTable({
  data,
  pageIndex,
  pageCount,
  onPageChange,
}: SubscriptionsTableProps) {
  const {
    mutate: renew,
    isPending,
    variables: renewingVars,
  } = useRenewSubscriptionMutation();
  const { showSuccess, showError } = useToast();
  const [renewTarget, setRenewTarget] = useState<Subscription | null>(null);
  const [renewResult, setRenewResult] = useState<
    RenewSubscriptionResult["data"] | null
  >(null);

  const confirmRenew = () => {
    if (!renewTarget) return;
    renew(
      { subscriptionId: renewTarget.id },
      {
        onSuccess: (res) => {
          setRenewTarget(null);
          setRenewResult(res.data);
        },
        onError: (error) => {
          showError(
            "Renewal failed",
            getApiErrorMessage(error, "Could not renew this subscription."),
          );
        },
      },
    );
  };

  const copyPaymentLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showSuccess("Copied", "Payment link copied to clipboard.");
    } catch {
      showError("Copy failed", "Copy the link manually from the field.");
    }
  };

  const columns = useMemo<ColumnDef<Subscription>[]>(
    () => [
      ...baseColumns,
      {
        id: "actions",
        cell: ({ row }) => {
          const subscription = row.original;
          const canRenew = isExpiredSubscriptionStatus(subscription.status);
          const isRenewingThis = isPending && renewingVars?.subscriptionId === subscription.id;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                  size="icon"
                >
                  <IconDotsVertical />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[11rem]">
                <DropdownMenuItem asChild>
                  <Link to={`/dashboard/subscriptions/${subscription.id}`}>
                    View Details
                  </Link>
                </DropdownMenuItem>
                {canRenew ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      disabled={isPending}
                      onSelect={() => setRenewTarget(subscription)}
                    >
                      {isRenewingThis ? (
                        <Loader2
                          className="size-4 shrink-0 animate-spin"
                          aria-hidden
                        />
                      ) : null}
                      Renew subscription
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [isPending, renewingVars],
  );

  return (
    <>
      <DataTable
      data={data}
      columns={columns}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
      <ConfirmDialog
        open={renewTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) setRenewTarget(null);
        }}
        title="Renew subscription"
        description="This starts a renewal and creates a pending subscription. It is not active until the gym owner pays through the payment link that is generated next."
        confirmLabel="Start renewal"
        isLoading={isPending}
        onConfirm={confirmRenew}
      />
      <Dialog
        open={renewResult !== null}
        onOpenChange={(open) => {
          if (!open) setRenewResult(null);
        }}
      >
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Renewal started, payment required</DialogTitle>
            <DialogDescription>
              The subscription is {renewResult?.status ?? "pending"} and becomes
              active only after payment is completed.
            </DialogDescription>
          </DialogHeader>
          {renewResult?.paymentUrl ? (
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">Payment link</p>
              <input
                readOnly
                value={renewResult.paymentUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="border-input w-full rounded-md border bg-transparent px-3 py-2 text-xs"
              />
              {renewResult.reference ? (
                <p className="text-muted-foreground text-xs">
                  Reference: {renewResult.reference}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm">No payment link was returned.</p>
          )}
          <DialogFooter>
            {renewResult?.paymentUrl ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void copyPaymentLink(renewResult.paymentUrl!)}
                >
                  Copy link
                </Button>
                <Button asChild>
                  <a
                    href={renewResult.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open payment page
                  </a>
                </Button>
              </>
            ) : (
              <Button type="button" onClick={() => setRenewResult(null)}>
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
