"use client";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from "@/components/ui/sidebar";
import {
  LayoutDashboardIcon,
  Package,
  ShoppingCart,
  Receipt,
  Truck,
  FileBarChart2,
  AlertTriangle,
  UsersIcon,
  SettingsIcon,
  ShieldCheckIcon,
  PlusIcon,
  ChevronRight,
  Tag,
  Award,
  Building2,
  Wallet
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";

export const customNavItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
  { title: "POS / Billing", href: "/dashboard/pos", icon: ShoppingCart },
  {
    title: "Marketing",
    icon: Tag,
    items: [
      { title: "Marketing Dashboard", href: "/dashboard/marketing", icon: LayoutDashboardIcon },
      { title: "Promotions", href: "/dashboard/promotions", icon: Tag },
      { title: "Combo Offers", href: "/dashboard/combos", icon: Tag },
      { title: "Bundle Deals", href: "/dashboard/bundles", icon: Tag },
      { title: "Bulk Discounts", href: "/dashboard/bulk-rules", icon: Tag },
      { title: "Coupons", href: "/dashboard/coupons", icon: Tag },
      { title: "Customers", href: "/dashboard/customers", icon: UsersIcon }
    ]
  },
  {
    title: "Inventory",
    icon: Package,
    items: [
      { title: "All Products", href: "/dashboard/products", icon: Package },
      { title: "Add Product", href: "/dashboard/products/add", icon: PlusIcon }
    ]
  },
  {
    title: "Sales",
    icon: Receipt,
    items: [
      { title: "Sales History", href: "/dashboard/sales", icon: Receipt },
      { title: "Reports", href: "/dashboard/reports", icon: FileBarChart2 }
    ]
  },
  {
    title: "Accounting",
    icon: Building2,
    items: [
      { title: "Financial Dashboard", href: "/dashboard/accounting", icon: LayoutDashboardIcon },
      { title: "Balance Sheet", href: "/dashboard/accounting/balance-sheet", icon: Building2 },
      { title: "Profit & Loss", href: "/dashboard/accounting/pl", icon: FileBarChart2 },
      { title: "GST Summary", href: "/dashboard/accounting/gst", icon: Receipt },
      { title: "Expenses", href: "/dashboard/accounting/expenses", icon: Wallet },
      { title: "Financial Reports", href: "/dashboard/accounting/reports", icon: FileBarChart2 },
      { title: "Accounting Settings", href: "/dashboard/accounting/settings", icon: SettingsIcon }
    ]
  },
  {
    title: "Suppliers",
    icon: Truck,
    items: [
      { title: "All Suppliers", href: "/dashboard/suppliers", icon: Truck },
      { title: "Add Supplier", href: "/dashboard/suppliers/add", icon: PlusIcon }
    ]
  },
  {
    title: "Purchases",
    icon: Truck,
    href: "/dashboard/purchases"
  },
  {
    title: "Stock Alerts",
    icon: AlertTriangle,
    href: "/dashboard/stock-alerts"
  },
  {
    title: "Users",
    icon: ShieldCheckIcon,
    items: [
      { title: "All Users", href: "/dashboard/users", icon: UsersIcon },
      { title: "Add User", href: "/dashboard/users/add", icon: PlusIcon },
      { title: "Roles", href: "/dashboard/roles", icon: ShieldCheckIcon }
    ]
  },
  {
    title: "Settings",
    icon: SettingsIcon,
    items: [
      { title: "General", href: "/dashboard/settings/general", icon: SettingsIcon },
      { title: "Loyalty", href: "/dashboard/settings/loyalty", icon: Award }
    ]
  }
];

export function flattenNavItems(items) {
  const result = [];
  for (const item of items || []) {
    if (item.href) result.push({ title: item.title, href: item.href });
    if (item.items)
      for (const sub of item.items) if (sub.href) result.push({ title: sub.title, href: sub.href });
  }
  return result;
}

export function useFilteredNavItems() {
  return customNavItems;
}

export function NavCustom() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const filteredNavItems = useFilteredNavItems();

  return (
    <SidebarGroup style={{ display: "unset" }}>
      <SidebarGroupContent className="grid gap-2">
        <SidebarMenu>
          {filteredNavItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              {item.items && item.items.length > 0 ? (
                <>
                  <div className="hidden group-data-[collapsible=icon]:block">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuButton tooltip={item.title}>
                          {item.icon && <item.icon />}
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        side={isMobile ? "bottom" : "right"}
                        align={isMobile ? "end" : "start"}
                        className="min-w-48 rounded-lg">
                        {item.items.map((subItem, index) => {
                          const SubIcon = subItem.icon;
                          if (!subItem.href) {
                            return (
                              <div
                                key={index}
                                className="text-muted-foreground px-2 py-1.5 text-xs font-semibold tracking-wider uppercase">
                                {SubIcon && <SubIcon className="mr-1.5 inline h-3 w-3" />}
                                {subItem.title}
                              </div>
                            );
                          }
                          return (
                            <DropdownMenuItem key={index} asChild>
                              <Link href={subItem.href}>
                                {SubIcon && <SubIcon className="h-4 w-4" />}
                                <span>{subItem.title}</span>
                              </Link>
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <Collapsible
                    className="group/collapsible block group-data-[collapsible=icon]:hidden"
                    defaultOpen={
                      !!item.items.find(
                        (s) => pathname === s.href || pathname.startsWith(s.href + "/")
                      )
                    }>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground"
                        tooltip={item.title}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem, key) => {
                          const SubIcon = subItem.icon;
                          if (!subItem.href) {
                            return (
                              <SidebarMenuSubItem key={key}>
                                <div className="text-sidebar-foreground/70 px-2 py-1.5 text-xs font-semibold tracking-wider uppercase">
                                  {SubIcon && <SubIcon className="mr-1.5 inline h-3 w-3" />}
                                  {subItem.title}
                                </div>
                              </SidebarMenuSubItem>
                            );
                          }
                          return (
                            <SidebarMenuSubItem key={key}>
                              <SidebarMenuSubButton
                                className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground"
                                isActive={pathname === subItem.href}
                                asChild>
                                <Link href={subItem.href}>
                                  {SubIcon && <SubIcon className="h-4 w-4" />}
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </>
              ) : (
                <SidebarMenuButton
                  className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground"
                  isActive={pathname === item.href}
                  tooltip={item.title}
                  asChild>
                  <Link href={item.href || "#"}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
