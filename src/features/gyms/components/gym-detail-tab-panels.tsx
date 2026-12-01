import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import { useToast } from "@/hooks/use-toast";
import {
  IconActivity,
  IconBarbell,
  IconBuilding,
  IconCalendar,
  IconCircleCheckFilled,
  IconCreditCard,
  IconCurrencyDollar,
  IconEdit,
  IconExternalLink,
  IconFileText,
  IconMail,
  IconMapPin,
  IconPhone,
  IconUser,
  IconUserFilled,
  IconUsers,
  IconBrandInstagram,
  IconBrandFacebook,
  IconBrandX,
  IconWorld,
  IconMap2,
} from "@tabler/icons-react";
import { type ColumnDef } from "@tanstack/react-table";

import { QueryError } from "@/components/molecules/query-error";

import { DataTable } from "@/components/data-table/data-table";
import {
  mergeSectionMetricCssVars,
  SectionMetricCard,
} from "@/features/dashboard/components/section-metric-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { cn, formatDate } from "@/lib/utils";
import { formatMoneyDisplayAsNgn } from "@/lib/format-ngn";
import { ChangeSubscriptionPlanDialog } from "@/features/subscriptions/components/change-subscription-plan-dialog";
import {
  useGymActivityQuery,
  useGymMembersQuery,
  useGymTrainersQuery,
} from "../services";
import type {
  GymActivityRow,
  GymMemberRow,
  GymTrainerRow,
} from "../services/api";
import type {
  Gym,
  GymLocation,
  GymRegistrationStatusRegistration,
  GymSubscription,
  GymRegistrationStatusResponse,
  ProposedLocation,
} from "../types";

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-lg font-semibold text-foreground">{children}</h3>;
}

function LabelRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

function formatCityState(gym: Gym): string {
  const a = gym.address;
  if (!a) return "—";
  const city = a.city?.trim();
  const state = a.state?.trim();
  if (city && state) return `${city}, ${state}`;
  return [city, state].filter(Boolean).join(", ") || "—";
}

type RegistrationDocuments =
  GymRegistrationStatusRegistration["documents"];

function isProbablyUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}

/** Returns an absolute http(s) URL, adding https:// to bare domains; null if unusable. */
function toExternalUrl(value: string | null | undefined): string | null {
  const raw = value?.trim();
  if (!raw) return null;
  if (isProbablyUrl(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;
  return /^[^\s/]+\.[^\s/]+/.test(raw) ? `https://${raw}` : null;
}

function DocumentValue({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  const raw = value?.trim();
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      {!raw ? (
        <p className="text-sm text-foreground">—</p>
      ) : isProbablyUrl(raw) ? (
        <a
          href={raw}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
        >
          <IconExternalLink className="size-4 shrink-0" aria-hidden />
          Open document
        </a>
      ) : (
        <p className="text-sm font-medium text-foreground break-words">{raw}</p>
      )}
    </div>
  );
}

function RegistrationDocumentsSection({
  documents,
}: {
  documents: RegistrationDocuments;
}) {
  const { showInfo } = useToast();

  if (!documents) {
    return (
      <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
        <SectionTitle>Compliance documents</SectionTitle>
        <p className="text-muted-foreground mt-3 text-sm">
          No registration document payload was returned for this gym.
        </p>
      </Card>
    );
  }

  const additional = documents.additionalDocuments?.filter(Boolean) ?? [];
  const rc = documents.rcValidation;

  return (
    <div className="space-y-4">
      <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
        <SectionTitle>Registration & IDs</SectionTitle>
        <p className="text-muted-foreground mt-1 text-sm">
          Submitted during gym owner onboarding (step 3 · compliance).
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <DocumentValue
            label="Company registration no. (RC)"
            value={documents.companyRegNo ?? undefined}
          />
          <DocumentValue label="RC number" value={documents.rcNumber ?? undefined} />
          <DocumentValue
            label="Government ID type"
            value={documents.governmentIdType ?? undefined}
          />
          <DocumentValue
            label="Government-issued ID"
            value={documents.governmentId ?? undefined}
          />
        </div>
      </Card>

      <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
        <SectionTitle>Address proof</SectionTitle>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <DocumentValue
            label="Date on address proof"
            value={
              documents.addressProofDate
                ? formatDate(documents.addressProofDate)
                : undefined
            }
          />
          <DocumentValue
            label="Address proof file"
            value={documents.addressProof ?? undefined}
          />
        </div>
      </Card>

      <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
        <SectionTitle>RC validation</SectionTitle>
        <p className="text-muted-foreground mt-1 text-sm">
          Run a compliance check against the submitted company / RC details. API
          wiring is not live yet.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() =>
              showInfo(
                "Coming soon",
                "RC validation from the admin dashboard is not available yet.",
              )
            }
          >
            Validate RC
          </Button>
          {rc?.verified != null && (
            <Badge
              variant="outline"
              className={
                rc.verified
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : ""
              }
            >
              {rc.verified ? "Verified" : "Not verified"}
            </Badge>
          )}
          {toExternalUrl(rc?.proofUrl) && (
            <a
              href={toExternalUrl(rc?.proofUrl) ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
            >
              <IconExternalLink className="size-4" />
              Validation proof
            </a>
          )}
        </div>
      </Card>

      {additional.length > 0 && (
        <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
          <SectionTitle>Additional documents</SectionTitle>
          <ul className="mt-4 space-y-3">
            {additional.map((url, i) => (
              <li key={`${url}-${i}`}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                >
                  <IconFileText className="size-4 shrink-0" aria-hidden />
                  Document {i + 1}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function ApprovalDetailsCard({
  gym,
  registrationStatus,
}: {
  gym: Gym;
  registrationStatus: GymRegistrationStatusResponse | null | undefined;
}) {
  if (!registrationStatus) return null;
  const reg = registrationStatus.registration;
  const approvalDetails = reg.approvalDetails;
  const isApproved = gym.approvalStatus === "approved";
  const isRejected = gym.approvalStatus === "rejected";
  if (!isApproved && !isRejected) return null;
  const reviewer = approvalDetails?.reviewedBy;
  const reviewerName = reviewer
    ? `${reviewer.firstName} ${reviewer.lastName}`.trim()
    : null;
  const reviewerEmail = reviewer?.email ?? null;
  const reviewedAt = approvalDetails?.reviewedAt
    ? formatDate(approvalDetails.reviewedAt)
    : null;
  return (
    <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
      <div className="flex items-center gap-2">
        <SectionTitle>
          {isApproved ? "Approval details" : "Rejection details"}
        </SectionTitle>
        <Badge
          variant="outline"
          className={cn(
            "capitalize",
            isApproved && "border-emerald-200 bg-emerald-50 text-emerald-800",
            isRejected && "border-red-200 bg-red-50 text-red-800",
          )}
        >
          {isApproved ? "Approved" : "Rejected"}
        </Badge>
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        {reviewerName && (
          <LabelRow
            icon={<IconUser className="size-5" />}
            label="Reviewed by"
            value={reviewerName}
          />
        )}
        {reviewerEmail && (
          <LabelRow
            icon={<IconMail className="size-5" />}
            label="Reviewer email"
            value={reviewerEmail}
          />
        )}
        {reviewedAt && (
          <LabelRow
            icon={<IconCalendar className="size-5" />}
            label="Reviewed at"
            value={reviewedAt}
          />
        )}
        {isRejected && reg.rejectionReason && (
          <div className="sm:col-span-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Rejection reason
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {reg.rejectionReason}
            </p>
          </div>
        )}
        {isRejected && reg.adminComments && (
          <div className="sm:col-span-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Admin comments
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {reg.adminComments}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

const TAB_PAGE_SIZE = 10;

function GymMembersTable({ gymId }: { gymId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useGymMembersQuery(gymId, {
    page,
    limit: TAB_PAGE_SIZE,
  });

  const columns = useMemo<ColumnDef<GymMemberRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="font-medium">{row.original.name.trim() || "—"}</div>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-muted-foreground text-sm">
            {row.original.email}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => {
          const active = row.original.status?.toLowerCase() === "active";
          return (
            <Badge
              variant="outline"
              className={cn(
                "gap-1.5 font-normal capitalize",
                active && "border-emerald-200 bg-emerald-50 text-emerald-800",
                !active && "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  active ? "bg-emerald-600" : "bg-muted-foreground",
                )}
              />
              {row.original.status}
            </Badge>
          );
        },
      },
      {
        accessorKey: "joinDate",
        header: "Joined",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.joinDate ? formatDate(row.original.joinDate) : "—",
      },
      {
        accessorKey: "lastCheckIn",
        header: "Last check-in",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.lastCheckIn ? formatDate(row.original.lastCheckIn) : "—",
      },
    ],
    [],
  );

  if (error && !data) {
    return (
      <QueryError
        error={error}
        title="Could not load members"
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <DataTable
      data={data?.data ?? []}
      columns={columns}
      isLoading={isLoading}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No members to show."
      pageIndex={page - 1}
      pageCount={data?.pagination.totalPages}
      onPageChange={(pageIndex) => setPage(pageIndex + 1)}
    />
  );
}

function GymTrainersTable({ gymId }: { gymId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useGymTrainersQuery(gymId, {
    page,
    limit: TAB_PAGE_SIZE,
  });

  const columns = useMemo<ColumnDef<GymTrainerRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Trainer",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="font-semibold">{row.original.name.trim() || "—"}</span>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {row.original.email}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        enableSorting: false,
        cell: ({ row }) => {
          const active = row.original.status?.toLowerCase() === "active";
          return (
            <Badge
              variant="outline"
              className={cn(
                "gap-1.5 font-normal capitalize",
                active && "border-emerald-200 bg-emerald-50 text-emerald-800",
                !active && "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  active ? "bg-emerald-600" : "bg-muted-foreground",
                )}
              />
              {row.original.status}
            </Badge>
          );
        },
      },
    ],
    [],
  );

  if (error && !data) {
    return (
      <QueryError
        error={error}
        title="Could not load trainers"
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <DataTable
      data={data?.data ?? []}
      columns={columns}
      isLoading={isLoading}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No trainers to show."
      pageIndex={page - 1}
      pageCount={data?.pagination.totalPages}
      onPageChange={(pageIndex) => setPage(pageIndex + 1)}
    />
  );
}

function GymActivityTable({ gymId }: { gymId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useGymActivityQuery(gymId, {
    page,
    limit: TAB_PAGE_SIZE,
  });

  const columns = useMemo<ColumnDef<GymActivityRow>[]>(
    () => [
      {
        accessorKey: "action",
        header: "Action",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="font-medium">{row.original.action}</span>
        ),
      },
      {
        accessorKey: "target",
        header: "Target",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">
            {row.original.target}
          </span>
        ),
      },
      {
        accessorKey: "actor",
        header: "By",
        enableSorting: false,
      },
      {
        accessorKey: "when",
        header: "When",
        enableSorting: false,
        cell: ({ row }) => formatDate(row.original.when),
      },
    ],
    [],
  );

  if (error && !data) {
    return (
      <QueryError
        error={error}
        title="Could not load activity"
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <DataTable
      data={data?.data ?? []}
      columns={columns}
      isLoading={isLoading}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      emptyMessage="No activity recorded for this gym."
      pageIndex={page - 1}
      pageCount={data?.pagination.totalPages}
      onPageChange={(pageIndex) => setPage(pageIndex + 1)}
    />
  );
}

const METRIC_BASE_VARS = {
  "--success-500": "#22c55e",
  "--error-400": "#dc5959",
  "--grey-500": "#959595",
} as Record<string, string>;

export type GymDetailTabPanelsProps = {
  gymId: string;
  gym: Gym;
  locations: GymLocation[];
  proposedLocations?: ProposedLocation[];
  subscription: GymSubscription | null;
  planLabel: string;
  registrationDocuments: RegistrationDocuments;
  registrationStatus?: GymRegistrationStatusResponse | null;
  metrics: {
    totalMembers: number;
    activeMembers: number;
    totalTrainers: number;
    totalClasses: number | undefined;
    checkInsToday: number | undefined;
    totalRevenueDisplay: string;
  };
};

export function GymDetailTabPanels({
  gymId,
  gym,
  locations,
  proposedLocations = [],
  subscription,
  planLabel,
  registrationDocuments,
  registrationStatus,
  metrics,
}: GymDetailTabPanelsProps) {
  const [changePlanOpen, setChangePlanOpen] = useState(false);
  const aboutText = gym.description?.trim() || null;
  const currentPlanId =
    typeof subscription?.platformPlanId === "string" ? subscription.platformPlanId : null;

  const ownerName = gym.owner
    ? `${gym.owner.firstName} ${gym.owner.lastName}`.trim()
    : "—";
  const ownerEmail = gym.owner?.email ?? gym.email ?? "—";
  const ownerPhone =
    gym.phoneNumber ??
    (gym.owner?.phoneNumber ? String(gym.owner.phoneNumber) : null) ??
    "—";
  const ownerLocation = formatCityState(gym);
  const createdLabel = formatDate(gym.createdAt);

  const billingCycle = !subscription
    ? "—"
    : subscription.isTrial
      ? "Trial"
      : subscription.autoRenew
        ? "Auto-renewing"
        : "Manual renewal";
  const nextBilling =
    subscription?.nextPaymentDate != null
      ? formatDate(subscription.nextPaymentDate)
      : "—";

  const monthlyPriceDisplay =
    subscription?.monthlyPrice && String(subscription.monthlyPrice).trim()
      ? formatMoneyDisplayAsNgn(subscription.monthlyPrice)
      : "—";

  return (
    <>
      <TabsContent value="overview" className="mt-4 space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
            <SectionTitle>About</SectionTitle>
            {aboutText ? (
              <p className="text-muted-foreground text-sm leading-relaxed">
                {aboutText}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm italic">
                No description provided.
              </p>
            )}
            {locations.length > 0 && (
              <p className="text-muted-foreground mt-4 text-xs">
                {locations.length} location{locations.length !== 1 ? "s" : ""}{" "}
                on file
              </p>
            )}
            {(gym.website || gym.socialLinks) && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {toExternalUrl(gym.website) && (
                  <a
                    href={toExternalUrl(gym.website) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <IconWorld className="size-4 shrink-0" />
                    Website
                  </a>
                )}
                {toExternalUrl(gym.socialLinks?.instagram) && (
                  <a
                    href={toExternalUrl(gym.socialLinks?.instagram) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <IconBrandInstagram className="size-4 shrink-0" />
                    Instagram
                  </a>
                )}
                {toExternalUrl(gym.socialLinks?.facebook) && (
                  <a
                    href={toExternalUrl(gym.socialLinks?.facebook) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <IconBrandFacebook className="size-4 shrink-0" />
                    Facebook
                  </a>
                )}
                {toExternalUrl(gym.socialLinks?.twitterX) && (
                  <a
                    href={toExternalUrl(gym.socialLinks?.twitterX) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <IconBrandX className="size-4 shrink-0" />
                    X
                  </a>
                )}
              </div>
            )}
          </Card>
          <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
            <SectionTitle>Owner details</SectionTitle>
            <div className="grid gap-5">
              <LabelRow
                icon={<IconUser className="size-5" />}
                label="Owner"
                value={ownerName}
              />
              <LabelRow
                icon={<IconMail className="size-5" />}
                label="Email"
                value={ownerEmail}
              />
              <LabelRow
                icon={<IconPhone className="size-5" />}
                label="Phone"
                value={ownerPhone}
              />
              <LabelRow
                icon={<IconMapPin className="size-5" />}
                label="Location"
                value={ownerLocation}
              />
              <LabelRow
                icon={<IconCalendar className="size-5" />}
                label="Created"
                value={createdLabel}
              />
            </div>
          </Card>
        </div>
        <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
          <SectionTitle>Subscription</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <LabelRow
              icon={<IconCreditCard className="size-5" />}
              label="Plan"
              value={planLabel}
            />
            <LabelRow
              icon={<IconActivity className="size-5" />}
              label="Billing cycle"
              value={billingCycle}
            />
            <LabelRow
              icon={<IconCalendar className="size-5" />}
              label="Next billing"
              value={nextBilling}
            />
            <LabelRow
              icon={<IconCurrencyDollar className="size-5" />}
              label="Total membership revenue"
              value={metrics.totalRevenueDisplay}
            />
          </div>
        </Card>

        <ApprovalDetailsCard gym={gym} registrationStatus={registrationStatus} />
      </TabsContent>

      <TabsContent value="documents" className="mt-4">
        <RegistrationDocumentsSection documents={registrationDocuments} />
      </TabsContent>

      <TabsContent value="members" className="mt-4 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <SectionMetricCard
            title="Total members"
            value={String(metrics.totalMembers)}
            icon={<IconUserFilled className="size-6" />}
            iconBgVar="var(--purple-50)"
            iconColorVar="var(--purple-500)"
            comparisonText=""
            hoverShadowClass="hover:shadow-[0_14px_30px_-20px_rgba(126,82,255,0.26)]"
            style={mergeSectionMetricCssVars({
              ...METRIC_BASE_VARS,
              "--purple-50": "#f2eeff",
              "--purple-500": "#7e52ff",
            })}
            bottomSlot={
              <span
                className="text-xs font-medium"
                style={{ color: "var(--grey-500)" }}
              >
                {metrics.activeMembers} active members
              </span>
            }
          />
          <SectionMetricCard
            title="Active members"
            value={String(metrics.activeMembers)}
            icon={<IconCircleCheckFilled className="size-6" />}
            iconBgVar="var(--success-50)"
            iconColorVar="var(--success-500)"
            comparisonText="Currently active"
            hoverShadowClass="hover:shadow-[0_14px_30px_-20px_rgba(34,197,94,0.22)]"
            style={mergeSectionMetricCssVars({
              ...METRIC_BASE_VARS,
              "--success-50": "#ecfdf3",
              "--success-500": "#22c55e",
            })}
          />
        </div>
        <GymMembersTable gymId={gymId} />
      </TabsContent>

      <TabsContent value="activity" className="mt-4">
        <GymActivityTable gymId={gymId} />
      </TabsContent>

      <TabsContent value="subscription" className="mt-4">
        <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
          <SectionTitle>Current subscription</SectionTitle>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Plan
                </p>
                <p className="mt-1 text-sm font-bold">{planLabel}</p>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Billing cycle
                </p>
                <p className="mt-1 text-sm font-medium">{billingCycle}</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Next billing date
                </p>
                <p className="mt-1 text-sm font-medium">{nextBilling}</p>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Monthly price
                </p>
                <p className="mt-1 text-sm font-medium">{monthlyPriceDisplay}</p>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-[#F4F4F4] pt-6">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              disabled={!subscription}
              title={subscription ? undefined : "This gym has no subscription to change"}
              onClick={() => setChangePlanOpen(true)}
            >
              <IconEdit className="size-4" />
              Change plan
            </Button>
            <p className="text-muted-foreground mt-2 text-xs">
              Moves the gym to another active plan without billing. The next renewal uses
              the new price.
            </p>
            {subscription ? (
              <ChangeSubscriptionPlanDialog
                subscriptionId={subscription.id}
                planType="gym_owner"
                currentPlanId={currentPlanId}
                open={changePlanOpen}
                onOpenChange={setChangePlanOpen}
              />
            ) : null}
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="trainers" className="mt-4">
        <GymTrainersTable gymId={gymId} />
      </TabsContent>

      <TabsContent value="locations" className="mt-4">
        {locations.length > 0 ? (
          <div className="space-y-4">
            {locations.map((loc) => {
              const cityState = [
                loc.address?.city?.trim(),
                loc.address?.state?.trim(),
              ]
                .filter(Boolean)
                .join(", ");
              const fullAddress = [
                loc.address?.street?.trim(),
                cityState,
                loc.address?.country?.trim(),
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <Card
                  key={loc.id}
                  className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold">
                      {loc.locationName || "Unnamed location"}
                    </h4>
                    {loc.isHeadquarters && (
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/10 text-primary text-xs"
                      >
                        HQ
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs",
                        loc.isActive
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "text-muted-foreground",
                      )}
                    >
                      {loc.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {fullAddress && (
                      <LabelRow
                        icon={<IconMapPin className="size-5" />}
                        label="Address"
                        value={fullAddress}
                      />
                    )}
                    {loc.phone && (
                      <LabelRow
                        icon={<IconPhone className="size-5" />}
                        label="Phone"
                        value={loc.phone}
                      />
                    )}
                    {loc.email && (
                      <LabelRow
                        icon={<IconMail className="size-5" />}
                        label="Email"
                        value={loc.email}
                      />
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : proposedLocations.length > 0 ? (
          <div className="space-y-4">
            <p className="text-muted-foreground text-xs">
              These locations were submitted during onboarding and are pending admin approval.
            </p>
            {proposedLocations.map((loc) => {
              const cityState = [loc.city?.trim(), loc.state?.trim()]
                .filter(Boolean)
                .join(", ");
              const fullAddress = [loc.address?.trim(), cityState, loc.country?.trim()]
                .filter(Boolean)
                .join(", ");

              return (
                <Card
                  key={`${loc.locationName}-${loc.address}`}
                  className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold">
                      {loc.locationName || "Unnamed location"}
                    </h4>
                    {loc.isHeadquarters && (
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/10 text-primary text-xs"
                      >
                        HQ
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className="text-xs border-amber-200 bg-amber-50 text-amber-700"
                    >
                      Pending
                    </Badge>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {fullAddress && (
                      <LabelRow
                        icon={<IconMapPin className="size-5" />}
                        label="Address"
                        value={fullAddress}
                      />
                    )}
                    {loc.phone && (
                      <LabelRow
                        icon={<IconPhone className="size-5" />}
                        label="Phone"
                        value={loc.phone}
                      />
                    )}
                    {loc.email && (
                      <LabelRow
                        icon={<IconMail className="size-5" />}
                        label="Email"
                        value={loc.email}
                      />
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="rounded-md border-[#F4F4F4] bg-white p-6 shadow-none">
            <p className="text-muted-foreground text-sm">
              No locations on file for this gym.
            </p>
          </Card>
        )}
      </TabsContent>
    </>
  );
}

export const GYM_DETAIL_TAB_ITEMS = [
  { value: "overview", label: "Overview", icon: IconBuilding },
  { value: "documents", label: "Documents", icon: IconFileText },
  { value: "members", label: "Members", icon: IconUsers },
  { value: "locations", label: "Locations", icon: IconMap2 },
  { value: "activity", label: "Activity log", icon: IconActivity },
  { value: "subscription", label: "Subscription", icon: IconCreditCard },
  { value: "trainers", label: "Trainers", icon: IconBarbell },
] as const;
