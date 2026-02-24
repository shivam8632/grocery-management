"use client";

import * as React from "react";
import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import { PlusIcon } from "@radix-ui/react-icons";
import { usePathname } from "next/navigation";
import { useIsTablet } from "@/hooks/use-mobile";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from "@/components/ui/sidebar";
import { NavMain } from "@/components/layout/sidebar/nav-main";
import { NavCustom } from "@/components/layout/sidebar/nav-custom.jsx";
import { NavUser } from "@/components/layout/sidebar/nav-user";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { toggleSidebar, state, setOpen, setOpenMobile, isMobile } = useSidebar();
  const pathname = usePathname();
  const isTablet = useIsTablet();
  const isCollapsed = state === "collapsed";

  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [pathname]);

  // Only set sidebar state based on tablet if cookie doesn't exist
  // Otherwise, respect the cookie value
  useEffect(() => {
    // Check if cookie exists
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("sidebar_state="))
      ?.split("=")[1];

    // Only override with tablet logic if no cookie exists
    if (cookieValue === undefined) {
      setOpen(!isTablet);
    }
    // Note: We intentionally don't include setOpen in dependencies
    // because it's a stable function from the context that may be recreated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTablet]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu className="flex flex-row gap-2">
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="h-10 group-data-[collapsible=icon]:px-0! hover:bg-transparent">
                  <Link href="/dashboard" className="flex items-center gap-2 hover:bg-transparent text-sidebar-foreground">
                    <Package className="h-8 w-8 shrink-0" aria-hidden />
                    {!isCollapsed && (
                      <span className="font-semibold truncate">Grocery</span>
                    )}
                  </Link>
                </SidebarMenuButton>
              </DropdownMenuTrigger>

            </DropdownMenu>
          </SidebarMenuItem>
          <Button
            onClick={toggleSidebar}
            size="icon"
            variant="ghost"
            className={`opacity-0 absolute right-[-10px] top-5.5 p-1 h-fit w-fit z-999 shadow-xl pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto bg-sidebar-accent text-sidebar-accent-foreground hover:opacity-90 ${state === "collapsed" ? "right-[-15px]" : ""}`}
          >
            {state === "collapsed" ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <ScrollArea className="h-full">
          <NavCustom />
        </ScrollArea>
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
