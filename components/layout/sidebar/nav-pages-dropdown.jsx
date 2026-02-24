"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useFilteredNavItems, flattenNavItems } from "./nav-custom.jsx";

/** Only list pages that have tables (list views) */
const TABLE_PAGE_HREFS = new Set([
  "/dashboard/users",      // All Users
  "/dashboard/roles",       // Roles
  "/dashboard/property",    // All Properties/Listing
  "/dashboard/contacts",    // All Contacts
  "/dashboard/agents",      // All Agents
  "/dashboard/enquiries",   // All Enquiries
]);

export function NavPagesDropdown() {
  const pathname = usePathname();
  const filteredItems = useFilteredNavItems();
  const allFlat = flattenNavItems(filteredItems);
  const flatPages = allFlat.filter((p) => TABLE_PAGE_HREFS.has(p.href));

  if (flatPages.length === 0) return null;

  const currentPage = flatPages.find((p) => p.href === pathname);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-2">
          <LayoutGrid className="h-4 w-4" />
          {currentPage ? currentPage.title : "Pages"}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48 max-h-[70vh] overflow-y-auto">
        {flatPages.map((page) => (
          <DropdownMenuItem key={page.href} asChild>
            <Link href={page.href}>{page.title}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
