"use client";

import { ArrowUpDown, MoreHorizontal, Edit, Trash2, UserCheck, UserX, Mail, Phone } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";

import { generateAvatarFallback } from "@/lib/utils";
import { toast } from "sonner";

// ============================================
// Helpers
// ============================================

const formatDate = (dateString) => {
  if (!dateString) return "—";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  } catch {
    return "—";
  }
};

const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "-";
  }
};

const getStatusString = (status) => {
  // Handle numeric status: 0 = Inactive, 1 = Active
  if (status === 1 || status === "1") {
    return "Active";
  }
  if (status === 0 || status === "0") {
    return "Inactive";
  }
  // Handle string status
  if (typeof status === "string") {
    return status;
  }
  // Handle object with name property
  if (status && typeof status === "object" && status.name) {
    return String(status.name);
  }
  return "";
};

const getStatusVariant = (status) => {
  const normalizedStatus = getStatusString(status).toLowerCase();
  if (normalizedStatus === "active") return "default";
  if (normalizedStatus === "inactive" || normalizedStatus === "in-active") return "destructive";
  return "secondary";
};

const getUserTypeColor = (userType) => {
  const type = userType?.toLowerCase() || "";
  if (type.includes("super")) return "text-purple-600 bg-purple-50 dark:bg-purple-900/20";
  if (type.includes("admin")) return "text-blue-600 bg-blue-50 dark:bg-blue-900/20";
  if (type.includes("manager")) return "text-green-600 bg-green-50 dark:bg-green-900/20";
  if (type.includes("agent")) return "text-orange-600 bg-orange-50 dark:bg-orange-900/20";
  return "text-gray-600 bg-gray-50 dark:bg-gray-900/20";
};

// ============================================
// Column Definitions
// ============================================

export const createColumns = (currentUserId, _router, onDelete, onStatusChange, canDelete = false) => {
  return [
    // User Info Column
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3 h-8 font-semibold"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          User
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const user = row.original;
        const name = user.name || "Unknown";
        const email = user.email || "";
        const image = user.profilePhoto || user.avatar || user.image;

        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border">
              <AvatarImage src={image} alt={name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {generateAvatarFallback(name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">{email}</span>
            </div>
          </div>
        );
      }
    },

    // User Type Column
    {
      accessorKey: "userType",
      header: "Type",
      cell: ({ row }) => {
        const userType = row.original.userType;
        if (!userType) return <span className="text-muted-foreground">—</span>;

        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUserTypeColor(userType)}`}>
            {userType.replace(/([A-Z])/g, " $1").trim()}
          </span>
        );
      }
    },

    // Role Column
    {
      id: "role",
      header: "Role",
      cell: ({ row }) => {
        const roleName =
          row.original.roleData?.name ||
          row.original.role?.name ||
          row.original.roleName ||
          null;

        if (!roleName) return <span className="text-muted-foreground">—</span>;

        return <span className="text-sm">{roleName}</span>;
      }
    },

    // Contact Column
    {
      accessorKey: "phone",
      header: "Contact",
      cell: ({ row }) => {
        const phone = row.original.phone;
        const email = row.original.email;

        return (
          <div className="flex items-center gap-2">
            <TooltipProvider>
              {phone ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={`tel:${phone}`}
                      className="flex items-center justify-center h-8 w-8 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Phone className="h-4 w-4 text-muted-foreground" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>{phone}</TooltipContent>
                </Tooltip>
              ) : (
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted opacity-50 cursor-not-allowed">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </TooltipProvider>

            <TooltipProvider>
              {email ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={`mailto:${email}`}
                      className="flex items-center justify-center h-8 w-8 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Mail className="h-4 w-4 text-muted-foreground" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>{email}</TooltipContent>
                </Tooltip>
              ) : (
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted opacity-50 cursor-not-allowed">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </TooltipProvider>
          </div>
        );
      }
    },

    // Status Column
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3 h-8 font-semibold"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        const statusText = getStatusString(status) || "Inactive";
        return (
          <Badge variant={getStatusVariant(status)} className={statusText.toLowerCase() === "active" ? "bg-green-200 text-green-700 dark:bg-green-950 dark:text-green-300" : "text-red-600 bg-red-200 dark:bg-red-900/20"}>
            {statusText}
          </Badge>
        );
      }
    },

    // Last Login Column
    {
      accessorKey: "lastLogin",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3 h-8 font-semibold"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Last Login
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const lastLogin = row.original.lastLogin || row.original.last_login;
        return (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(lastLogin)}
          </span>
        );
      }
    },

    // Created Date Column
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="-ml-3 h-8 font-semibold"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Created
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const createdAt = row.original.createdAt || row.original.created_at;
        return (
          <span className="text-sm text-muted-foreground">
            {formatDate(createdAt)}
          </span>
        );
      }
    },

    // Actions Column
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
        const userId = user.id?.toString() || "";
        const userName = user.name || "this user";
        const isCurrentUser = userId === currentUserId || String(user.id) === String(currentUserId);
        const statusText = getStatusString(user.status);
        const isActive = statusText.toLowerCase() === "active";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem asChild>
                <Link href={`/dashboard/users/${userId}`} className="cursor-pointer">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit User
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onStatusChange(userId, userName, isActive ? 0 : 1)}
                disabled={isCurrentUser}
              >
                {isActive ? (
                  <>
                    <UserX className="mr-2 h-4 w-4" />
                    Deactivate
                  </>
                ) : (
                  <>
                    <UserCheck className="mr-2 h-4 w-4" />
                    Activate
                  </>
                )}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {canDelete && (isCurrentUser ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <DropdownMenuItem
                          disabled
                          className="cursor-not-allowed opacity-50"
                          onClick={(e) => {
                            e.preventDefault();
                            toast.error("You cannot delete your own account.");
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>You cannot delete yourself</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <DropdownMenuItem
                  onClick={() => onDelete(userId, userName)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      }
    }
  ];
};
