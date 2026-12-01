import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconChevronRight, IconSettings } from "@tabler/icons-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

const SYSTEM_LINKS = [
  { title: "Activity Feed", url: "/dashboard/system/activity" },
  { title: "Audit Trail", url: "/dashboard/system/audit-trail" },
  { title: "Ledger", url: "/dashboard/system/ledger" },
  { title: "System Configuration", url: "/dashboard/system/config" },
  { title: "Notification Templates", url: "/dashboard/system/notification-templates" },
  { title: "Role Templates", url: "/dashboard/system/role-templates" },
  { title: "Terms and Privacy", url: "/dashboard/system/platform-terms" },
];

/** Collapsible "System" section for the platform-level admin pages. */
export function NavSystemGroup() {
  const { pathname } = useLocation();
  const groupActive = pathname.startsWith("/dashboard/system/");
  const [open, setOpen] = useState(groupActive);

  useEffect(() => {
    if (groupActive) setOpen(true);
  }, [groupActive]);

  return (
    <SidebarGroup className="pt-0">
      <SidebarGroupContent>
        <SidebarMenu>
          <Collapsible
            asChild
            open={open}
            onOpenChange={setOpen}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip="System">
                  <IconSettings />
                  <span>System</span>
                  <IconChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {SYSTEM_LINKS.map((link) => (
                    <SidebarMenuSubItem key={link.url}>
                      <SidebarMenuSubButton asChild isActive={pathname === link.url}>
                        <Link to={link.url}>
                          <span>{link.title}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
