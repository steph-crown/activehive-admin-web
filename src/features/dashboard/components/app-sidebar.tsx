import {
  IconBadges,
  IconBuildingStore,
  IconCertificate,
  IconChecklist,
  IconBuildingBank,
  IconClipboardCheck,
  IconCreditCard,
  IconDashboard,
  IconGift,
  IconHeadset,
  IconMapPin,
  IconPencilDollar,
  IconPodium,
  IconReceipt,
  IconShield,
  IconTags,
  IconTrophy,
  IconUserCheck,
  IconUserStar,
} from "@tabler/icons-react";
import * as React from "react";

import { Logo } from "@/components/icons/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavMain } from "./nav-main";
import { NavSubscriptionsGroup } from "./nav-subscriptions-group";
import { NavSystemGroup } from "./nav-system-group";
import { NavUser } from "./nav-user";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Admin Users",
      url: "/dashboard/admins",
      icon: IconShield,
    },
    {
      title: "Gyms",
      url: "/dashboard/gyms",
      icon: IconBuildingStore,
    },
    {
      title: "Gym Owners",
      url: "/dashboard/gym-owners",
      icon: IconUserCheck,
    },

    {
      title: "Locations",
      url: "/dashboard/locations",
      icon: IconMapPin,
    },
    // {
    //   title: "Users",
    //   url: "/dashboard/users",
    //   icon: IconUsers,
    // },
    // {
    //   title: "Staff",
    //   url: "/dashboard/staff",
    //   icon: IconUser,
    // },
    // {
    //   title: "Members",
    //   url: "/dashboard/members",
    //   icon: IconUser,
    // },
    {
      title: "Freelance Trainers",
      url: "/dashboard/trainers",
      icon: IconUserStar,
    },
    {
      title: "Challenges",
      url: "/dashboard/challenges",
      icon: IconTrophy,
    },
  ],
  navTrailing: [
    {
      title: "Badges",
      url: "/dashboard/badges",
      icon: IconBadges,
    },
    {
      title: "Leaderboards",
      url: "/dashboard/leaderboards",
      icon: IconPodium,
    },
    {
      title: "Applications",
      url: "/dashboard/applications",
      icon: IconClipboardCheck,
    },
    {
      title: "Trainer Verification",
      url: "/dashboard/trainer-verifications",
      icon: IconCertificate,
    },
    {
      title: "Trainer Specialties",
      url: "/dashboard/specialties",
      icon: IconTags,
    },
    {
      title: "Payment Accounts",
      url: "/dashboard/payment-accounts",
      icon: IconCreditCard,
    },
    {
      title: "Settlements",
      url: "/dashboard/settlements",
      icon: IconReceipt,
    },
    {
      title: "Reconciliations",
      url: "/dashboard/reconciliations",
      icon: IconChecklist,
    },
    {
      title: "Withdrawals",
      url: "/dashboard/withdrawals",
      icon: IconBuildingBank,
    },
    {
      title: "Gift Cards",
      url: "/dashboard/gift-cards",
      icon: IconGift,
    },
    {
      title: "Payment Override",
      url: "/dashboard/payment-override",
      icon: IconPencilDollar,
    },
    {
      title: "Support Inbox",
      url: "/dashboard/support",
      icon: IconHeadset,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              {/* <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">Acme Inc.</span>
              </a> */}
              <Logo path="/dashboard" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={data.navMain}
          trailingItems={data.navTrailing}
          additionalMenuItems={<NavSubscriptionsGroup />}
        />
        <NavSystemGroup />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
