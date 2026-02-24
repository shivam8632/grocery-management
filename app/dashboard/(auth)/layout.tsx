"use client";

import React from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar/app-sidebar";
import { SiteHeader } from "@/components/layout/header";
import { HeaderActionsProvider } from "@/contexts/header-actions-context";
import { DynamicTitle } from "@/components/dynamic-title";
import { PermissionGuard } from "@/components/PermissionGuard";
import { DashboardAuthGuard } from "@/components/DashboardAuthGuard";

export default function AuthLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <DashboardAuthGuard>
      <SidebarProvider
        defaultOpen={true}
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 64)",
            "--header-height": "calc(var(--spacing) * 14)",
            "--content-padding": "calc(var(--spacing) * 4)",
            "--content-margin": "calc(var(--spacing) * 1.5)",
            "--content-full-height":
              "calc(100vh - var(--header-height) - (var(--content-padding) * 2) - (var(--content-margin) * 2))"
          } as React.CSSProperties
        }>
        <HeaderActionsProvider>
          <AppSidebar variant="inset" />
          <SidebarInset>
            <SiteHeader />
            <div className="flex flex-1 flex-col main bg-[var(--background)]">
              <div className="@container/main p-(--content-padding) xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto">
                <DynamicTitle />
                <PermissionGuard>{children}</PermissionGuard>
              </div>
            </div>
          </SidebarInset>
        </HeaderActionsProvider>
      </SidebarProvider>
    </DashboardAuthGuard>
  );
}
