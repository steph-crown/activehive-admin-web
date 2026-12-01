import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { IconPencil } from "@tabler/icons-react";
import { QueryError } from "@/components/molecules/query-error";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPlanAmount } from "../lib/subscription-display";
import { EditSubscriptionPlanDialog } from "./edit-subscription-plan-dialog";
import { PlanPromoCodesCard } from "./plan-promo-codes-card";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import {
  CardFieldsSkeleton,
  DetailTitleBadgeSkeleton,
} from "@/components/loader/page-skeleton";
import { AppSidebar } from "@/features/dashboard/components/app-sidebar";
import { SiteHeader } from "@/features/dashboard/components/site-header";
import { useSubscriptionPlanDetailQuery } from "../services";

export function SubscriptionPlanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useSubscriptionPlanDetailQuery(id);
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <div className="px-4 lg:px-6 space-y-4">
                  <DetailTitleBadgeSkeleton />
                  <CardFieldsSkeleton fields={8} />
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (error || !data) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="px-4 lg:px-6 py-6">
            <QueryError
              error={error}
              title="Failed to load subscription plan"
              onRetry={() => void refetch()}
            />
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  const plan = data;

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title={plan.name} />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <Link
                    to="/dashboard/subscription-plans"
                    aria-label="Back to subscription plans"
                    className={cn(buttonVariants({ variant: "ghost", size: "icon", className: "shrink-0" }))}
                  >
                    <ArrowLeft className="size-5" />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h1 className="text-3xl font-bold">{plan.name}</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                      Platform subscription plan details and pricing.
                    </p>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {plan.planType.replace("_", " ")}
                  </Badge>
                  <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
                    <IconPencil className="size-4" />
                    Edit
                  </Button>
                </div>
                <EditSubscriptionPlanDialog
                  plan={plan}
                  open={editOpen}
                  onOpenChange={setEditOpen}
                />

                <Card>
                  <CardHeader>
                    <CardTitle>Plan details</CardTitle>
                    <CardDescription>Overview and configuration.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 text-sm">
                    {plan.description && (
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Description</span>
                        <p className="font-medium">{plan.description}</p>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Price</span>
                        <p className="font-medium">
                          {formatPlanAmount(plan.price)}
                        </p>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">
                          Billing period
                        </span>
                        <p className="font-medium capitalize">
                          {plan.billingPeriod}
                        </p>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Trial days</span>
                        <p className="font-medium">
                          {plan.trialDays != null ? plan.trialDays : "—"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Active</span>
                        <Badge variant={plan.isActive ? "default" : "secondary"}>
                          {plan.isActive ? "Yes" : "No"}
                        </Badge>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Default</span>
                        <Badge variant={plan.isDefault ? "default" : "secondary"}>
                          {plan.isDefault ? "Yes" : "No"}
                        </Badge>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Popular</span>
                        <Badge variant={plan.isPopular ? "default" : "secondary"}>
                          {plan.isPopular ? "Yes" : "No"}
                        </Badge>
                      </div>
                    </div>
                    <div className="grid gap-1">
                      <span className="text-muted-foreground">Sort order</span>
                      <p className="font-medium">
                        {plan.sortOrder != null ? plan.sortOrder : "—"}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Max staff</span>
                        <p className="font-medium">{plan.maxStaff ?? "Unlimited"}</p>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Max locations</span>
                        <p className="font-medium">{plan.maxLocations ?? "Unlimited"}</p>
                      </div>
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Max classes / month</span>
                        <p className="font-medium">{plan.maxClassesPerMonth ?? "Unlimited"}</p>
                      </div>
                    </div>
                    {plan.featureFlags && plan.featureFlags.length > 0 && (
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Feature flags</span>
                        <div className="flex flex-wrap gap-1.5">
                          {plan.featureFlags.map((flag) => (
                            <Badge key={flag} variant="secondary" className="font-normal">
                              {flag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {plan.features && plan.features.length > 0 && (
                      <div className="grid gap-1">
                        <span className="text-muted-foreground">Features</span>
                        <ul className="list-disc list-inside text-sm">
                          {plan.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <PlanPromoCodesCard plan={plan} />

                {/* Later sections for analytics, usage, etc. can be added here */}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

