"use client";

import { BadgeCheck, Bell, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { generateAvatarFallback } from "@/lib/utils";
import { useGroceryAuth } from "@/contexts/grocery-auth-provider";

export default function UserMenu() {
  const router = useRouter();
  const { user, logout } = useGroceryAuth();

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const avatarFallback = generateAvatarFallback(userName);

  const handleLogout = () => {
    try {
      logout();
      showSuccessToast("You have been logged out successfully", "Logged Out");
      router.push("/login");
      router.refresh();
    } catch (error) {
      showErrorToast("Failed to log out. Please try again.", "Error");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar>
          <AvatarImage src={undefined} alt={userName} />
          <AvatarFallback className="rounded-lg">{avatarFallback}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width) min-w-60" align="end">
        <DropdownMenuLabel className="p-0">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <Avatar>
              <AvatarImage src={undefined} alt={userName} />
              <AvatarFallback className="rounded-lg">{avatarFallback}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">{userName}</span>
              <span className="text-muted-foreground truncate text-xs">{userEmail}</span>
              <span className="text-muted-foreground truncate text-xs capitalize">{user?.role}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <BadgeCheck />
            Account
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Bell />
            Notifications
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
