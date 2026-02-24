"use client";

import { Separator } from "@/components/ui/separator";
import Notifications from "@/components/layout/header/notifications";
import UserMenu from "@/components/layout/header/user-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useHeaderActions } from "@/contexts/header-actions-context";

export function SiteHeader() {
  const { actions: headerActions } = useHeaderActions();

  return (
    <header className="sticky top-0 z-50 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) md:rounded-tl-xl md:rounded-tr-xl">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2">
        <SidebarTrigger className="-ml-1 md:hidden" />
        {headerActions && (
          <>
            {headerActions}
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Notifications />
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
