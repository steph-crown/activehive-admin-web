import { Link } from "react-router-dom";
import { type ColumnDef } from "@tanstack/react-table";
import {
  IconCircleCheckFilled,
  IconDotsVertical,
  IconLoader,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/data-table/data-table";
import { formatDate } from "@/lib/utils";
import type { GymOwner } from "../types";

type GymOwnerActionsProps = {
  owner: GymOwner;
  onViewOwner?: (owner: GymOwner) => void;
  onEditOwner?: (owner: GymOwner) => void;
  onActivateOwner?: (owner: GymOwner) => void;
  onDeactivateOwner?: (owner: GymOwner) => void;
};

function GymOwnerActions({
  owner,
  onViewOwner,
  onEditOwner,
  onActivateOwner,
  onDeactivateOwner,
}: GymOwnerActionsProps) {
  // const { showSuccess, showError } = useToast();
  // const { mutateAsync: approveStep, isPending } = useApproveStepMutation();

  // const handleApprove = async () => {
  //   try {
  //     await approveStep({
  //       userId: owner.id,
  //       payload: {
  //         step: "documents",
  //         status: "approved",
  //         comments: "Approved by admin",
  //       },
  //     });
  //     showSuccess("Success", "Gym owner approved successfully");
  //   } catch (error) {
  //     const message =
  //       error instanceof Error
  //         ? error.message
  //         : "Failed to approve gym owner. Please try again.";
  //     showError("Error", message);
  //   }
  // };

  const isActive = owner.status === "active";
  const isPendingStatus = owner.status === "pending";
  const applicationGymId = isPendingStatus ? owner.ownedGyms?.[0]?.id : undefined;
  const hasStatusAction =
    !isPendingStatus &&
    (isActive ? Boolean(onDeactivateOwner) : Boolean(onActivateOwner));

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
      <DropdownMenuContent align="end" className="w-40">
        {onViewOwner && (
          <DropdownMenuItem onClick={() => onViewOwner(owner)}>
            View Details
          </DropdownMenuItem>
        )}
        {onEditOwner && (
          <DropdownMenuItem onClick={() => onEditOwner(owner)}>
            Edit
          </DropdownMenuItem>
        )}
        {/* {owner.status === "pending" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleApprove} disabled={isPending}>
              {isPending ? "Approving..." : "Approve"}
            </DropdownMenuItem>
          </>
        )} */}
        {applicationGymId && (
          <DropdownMenuItem asChild>
            <Link to={`/dashboard/gyms/${applicationGymId}`}>
              Review application
            </Link>
          </DropdownMenuItem>
        )}
        {isPendingStatus && (
          <DropdownMenuItem asChild>
            <Link to={`/dashboard/applications?userId=${owner.id}`}>
              Step-by-step review
            </Link>
          </DropdownMenuItem>
        )}
        {hasStatusAction && <DropdownMenuSeparator />}
        {!isPendingStatus && isActive && onDeactivateOwner && (
          <DropdownMenuItem onClick={() => onDeactivateOwner(owner)}>
            Deactivate
          </DropdownMenuItem>
        )}
        {!isPendingStatus && !isActive && onActivateOwner && (
          <DropdownMenuItem onClick={() => onActivateOwner(owner)}>
            Activate
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function makeGymOwnersColumns({
  onViewOwner,
  onEditOwner,
  onActivateOwner,
  onDeactivateOwner,
}: {
  onViewOwner?: (owner: GymOwner) => void;
  onEditOwner?: (owner: GymOwner) => void;
  onActivateOwner?: (owner: GymOwner) => void;
  onDeactivateOwner?: (owner: GymOwner) => void;
}): ColumnDef<GymOwner>[] {
  return [
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.email}</div>
      ),
    },
    {
      accessorKey: "firstName",
      header: "Name",
      cell: ({ row }) => {
        const owner = row.original;
        return (
          <div>
            {owner.firstName} {owner.lastName}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline" className="text-muted-foreground px-1.5 capitalize">
          {row.original.status === "active" ? (
            <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" />
          ) : (
            <IconLoader />
          )}
          {row.original.status}
        </Badge>
      ),
    },
    // {
    //   accessorKey: "ownedGyms",
    //   header: "Gyms",
    //   cell: ({ row }) => {
    //     const gyms = row.original.ownedGyms;
    //     return (
    //       <div className="text-sm">
    //         {gyms.length > 0 ? (
    //           <span>
    //             {gyms.length} gym{gyms.length !== 1 ? "s" : ""}
    //           </span>
    //         ) : (
    //           <span className="text-muted-foreground">No gyms</span>
    //         )}
    //       </div>
    //     );
    //   },
    // },
    {
      accessorKey: "onboardingCompleted",
      header: "Onboarding",
      cell: ({ row }) => (
        <Badge
          variant={row.original.onboardingCompleted ? "default" : "secondary"}
        >
          {row.original.onboardingCompleted ? "Completed" : "Pending"}
        </Badge>
      ),
    },
    {
      accessorKey: "isEmailVerified",
      header: "Email Verified",
      cell: ({ row }) => (
        <Badge variant={row.original.isEmailVerified ? "default" : "secondary"}>
          {row.original.isEmailVerified ? "Verified" : "Not Verified"}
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
    {
      id: "actions",
      cell: ({ row }) => (
        <GymOwnerActions
          owner={row.original}
          onViewOwner={onViewOwner}
          onEditOwner={onEditOwner}
          onActivateOwner={onActivateOwner}
          onDeactivateOwner={onDeactivateOwner}
        />
      ),
    },
  ];
}

type GymOwnersTableProps = {
  data: GymOwner[];
  onViewOwner?: (owner: GymOwner) => void;
  onEditOwner?: (owner: GymOwner) => void;
  onActivateOwner?: (owner: GymOwner) => void;
  onDeactivateOwner?: (owner: GymOwner) => void;
  pageIndex?: number;
  pageCount?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
};

export function GymOwnersTable({
  data,
  onViewOwner,
  onEditOwner,
  onActivateOwner,
  onDeactivateOwner,
  pageIndex,
  pageCount,
  onPageChange,
}: GymOwnersTableProps) {
  return (
    <DataTable
      data={data}
      columns={makeGymOwnersColumns({
        onViewOwner,
        onEditOwner,
        onActivateOwner,
        onDeactivateOwner,
      })}
      enableDrag={false}
      enableSelection={false}
      getRowId={(row) => row.id}
      pageIndex={pageIndex}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />
  );
}
