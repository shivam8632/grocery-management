"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

export const createColumns = (onRequestDelete, canDelete = false) => {
  return [
    // Select Checkbox
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
      enableHiding: false
    },

    //  Role Name
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Role Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium capitalize">{row.original.name || "—"}</div>
    },

    // Description
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <div className="text-muted-foreground">{row.original.description || "—"}</div>
      )
    },

    //  Created By
    {
      accessorKey: "createdBy",
      header: "Created by",
      cell: ({ row }) => <div className="capitalize">{row.original.createdBy?.name || "—"}</div>
    },

    //  Status
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const status = (row.original.status || "inactive").toLowerCase();
        const variant =
          status === "active" ? "success" : status === "inactive" ? "destructive" : "outline";

        return (
          <Badge variant={variant} className="capitalize">
            {status}
          </Badge>
        );
      }
    },

    //  Created Date
    {
      accessorKey: "createdAt",
      header: "Created Date",
      cell: ({ row }) => {
        const date = row.original.createdAt;
        return date ? new Date(date).toLocaleDateString("en-GB") : "—";
      }
    },

    // Actions
    {
      id: "actions",
      header: () => null,
      enableSorting: false,
      enableHiding: false,
      size: 60,
      cell: ({ row }) => {
        const role = row.original;
        const roleId = String(role.id || "");
        const roleName = role.name || "this role";

        const protectedRoles = ["superadmin", "admin", "agent", "manager"];
        const isProtected = roleId === "1" || protectedRoles.includes(role.name?.toLowerCase?.());

        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/roles/${roleId}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {canDelete && (
                  <DropdownMenuItem
                    disabled={isProtected}
                    className={
                      isProtected
                        ? "cursor-not-allowed opacity-50"
                        : "text-destructive focus:text-destructive"
                    }
                    onClick={() => !isProtected && onRequestDelete(roleId, roleName)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      }
    }
  ];
};