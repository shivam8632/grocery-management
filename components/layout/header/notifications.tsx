"use client";

import { useState } from "react";
import { BellIcon, ClockIcon, Check, Trash2, Heart, UserPlus, Home } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useIsMobile } from "@/hooks/use-mobile";
import { useNotifications } from "@/contexts/notification-provider";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import type { Notification } from "@/types/notification";

// Skeleton loader matching notification item layout (same pattern as Property/Agents/Users)
const NotificationsListSkeleton = () => (
  <div className="space-y-0">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="flex items-start gap-3 border-b px-4 py-3">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-full max-w-[85%]" />
          <Skeleton className="h-3 w-full max-w-[95%]" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    ))}
  </div>
);

const Notifications = () => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    isLoading,
    isConnected,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Format time relative to now
  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return dateString;
    }
  };

  // Get notification type icon and color
  const getTypeConfig = (type: string) => {
    switch (type) {
      case "follow":
        return { icon: UserPlus, bgColor: "bg-blue-500" };
      case "favorite":
        return { icon: Heart, bgColor: "bg-pink-500" };
      case "listing":
        return { icon: Home, bgColor: "bg-green-500" };
      case "ticket":
        return { icon: BellIcon, bgColor: "bg-orange-500" };
      case "message":
        return { icon: BellIcon, bgColor: "bg-indigo-500" };
      case "team":
        return { icon: UserPlus, bgColor: "bg-purple-500" };
      case "alert":
        return { icon: BellIcon, bgColor: "bg-red-500" };
      default:
        return { icon: BellIcon, bgColor: "bg-gray-500" };
    }
  };

  const isUnread = (item: Notification) => (item.readAt ?? item.read_at) == null;

  // Handle notification click
  const handleNotificationClick = async (notification: Notification) => {
    if (isUnread(notification)) {
      await markAsRead(notification.id);
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button size="icon-sm" variant="ghost" className="relative">
          <BellIcon />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -end-1 -top-1 flex size-5 items-center justify-center rounded-full p-0 text-[10px]"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align={isMobile ? "center" : "end"} className="ms-4 w-80 max-w-[min(90vw,20rem)] p-0 overflow-hidden">
        <DropdownMenuLabel className="bg-background dark:bg-muted sticky top-0 z-10 p-0">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-medium">Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={(e) => {
                    e.preventDefault();
                    markAllAsRead();
                  }}
                >
                  <Check className="mr-1 size-3" />
                  Mark all read
                </Button>
              )}
            </div>
          </div>
        </DropdownMenuLabel>

        <ScrollArea className="h-[250px]">
          {isLoading ? (
            <NotificationsListSkeleton />
          ) : notifications.length === 0 ? (
            <div className="flex h-32 flex-col items-center justify-center gap-2 text-muted-foreground">
              <BellIcon className="size-8 opacity-50" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            notifications.map((item: Notification) => {
              const unread = isUnread(item);
              return (
              <DropdownMenuItem
                key={item.id}
                className={`group flex cursor-pointer items-start gap-3 rounded-none border-b px-4 py-3 ${
                  unread ? "bg-muted/50" : ""
                }`}
                onClick={() => handleNotificationClick(item)}
              >
                <div className="flex flex-1 items-start gap-3">
                  {/* Avatar or Type indicator */}
                  <div className="flex-none">
                    {item.user?.avatar ? (
                      <Avatar className="size-9">
                        <AvatarImage src={item.user.avatar} />
                        <AvatarFallback>{item.user?.name?.charAt(0) || item.title.charAt(0)}</AvatarFallback>
                      </Avatar>
                    ) : (
                      (() => {
                        const { icon: Icon, bgColor } = getTypeConfig(item.type);
                        return (
                          <div className={`flex size-9 items-center justify-center rounded-full ${bgColor}`}>
                            <Icon className="size-4 text-white" />
                          </div>
                        );
                      })()
                    )}
                  </div>

                  {/* Content: title (truncate) + message below; unread indicator when readAt is null */}
                  <div className="flex flex-1 min-w-0 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <span
                        className={`truncate text-sm max-w-[198px] ${
                          unread ? "font-semibold" : "font-medium"
                        }`}
                        title={item.title}
                      >
                        {item.title}
                      </span>
                      {unread && (
                        <span className="mt-1.5 flex-shrink-0 block size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground break-words">
                      {item.message}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ClockIcon className="size-3 shrink-0" />
                      {formatTime(item.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Actions: Mark as read (unread only) + Delete */}
                <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  {item.status === "unread" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      title="Mark as read"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        markAsRead(item.id);
                      }}
                    >
                      <Check className="size-3.5 text-muted-foreground hover:text-foreground" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    title="Delete"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteNotification(item.id);
                    }}
                  >
                    <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </DropdownMenuItem>
            );
            })
          )}
        </ScrollArea>

        <DropdownMenuSeparator className="m-0" />
        <div className="p-2">
          <Button
            variant="outline"
            className="w-full"
            size="sm"
            asChild
          >
            <Link
              href="/dashboard/pages/notifications"
              onClick={() => setOpen(false)}
            >
              View all notifications
            </Link>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Notifications;
