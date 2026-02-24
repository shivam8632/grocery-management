"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/dashboard/pos": "POS / Billing",
  "/dashboard/products": "Products",
  "/dashboard/products/add": "Add Product",
  "/dashboard/sales": "Sales History",
  "/dashboard/suppliers": "Suppliers",
  "/dashboard/suppliers/add": "Add Supplier",
  "/dashboard/purchases": "Purchases",
  "/dashboard/stock-alerts": "Stock Alerts",
  "/dashboard/reports": "Reports",
  "/dashboard/users": "Users",
  "/dashboard/users/add": "Add User",
  "/dashboard/settings": "Settings",
  "/dashboard/settings/general": "General Settings"
};

function getPageTitle(pathname) {
  if (!pathname) return "Grocery Management";

  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0) {
    const lastSegment = segments[segments.length - 1];
    if (!isNaN(lastSegment)) {
      return segments.length > 1
        ? segments[segments.length - 2].charAt(0).toUpperCase() +
            segments[segments.length - 2].slice(1).replace(/-/g, " ")
        : "Grocery Management";
    }
    return lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace(/-/g, " ");
  }

  return "Grocery Management";
}

export function DynamicTitle() {
  const pathname = usePathname();

  useEffect(() => {
    const pageTitle = getPageTitle(pathname);
    document.title = `Grocery Management | ${pageTitle}`;
  }, [pathname]);

  return null;
}
