"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LogIn,
  Monitor,
  Smartphone,
  Clock,
  Calendar
} from "lucide-react";

// Mock data - Replace with API data
const loggedInUsers = [
  {
    id: 1,
    name: "John Smith",
    email: "john.smith@example.com",
    avatar: null,
    lastLogin: "2026-02-11T09:30:00",
    device: "Web",
    status: "online"
  },
  {
    id: 2,
    name: "Jane Doe",
    email: "jane.doe@example.com",
    avatar: null,
    lastLogin: "2026-02-11T08:45:00",
    device: "Mobile",
    status: "online"
  },
  {
    id: 3,
    name: "Mike Wilson",
    email: "mike.wilson@example.com",
    avatar: null,
    lastLogin: "2026-02-10T17:20:00",
    device: "Web",
    status: "offline"
  },
  {
    id: 4,
    name: "Sarah Ahmed",
    email: "sarah.ahmed@example.com",
    avatar: null,
    lastLogin: "2026-02-10T14:15:00",
    device: "Mobile",
    status: "offline"
  },
  {
    id: 5,
    name: "Ahmed Hassan",
    email: "ahmed.hassan@example.com",
    avatar: null,
    lastLogin: "2026-02-09T11:30:00",
    device: "Web",
    status: "offline"
  },
  {
    id: 6,
    name: "Fatima Ali",
    email: "fatima.ali@example.com",
    avatar: null,
    lastLogin: "2026-02-08T16:45:00",
    device: "Mobile",
    status: "offline"
  },
  {
    id: 7,
    name: "Omar Khalid",
    email: "omar.khalid@example.com",
    avatar: null,
    lastLogin: "2026-02-07T10:00:00",
    device: "Web",
    status: "offline"
  },
  {
    id: 8,
    name: "Layla Abbas",
    email: "layla.abbas@example.com",
    avatar: null,
    lastLogin: "2026-02-05T09:15:00",
    device: "Mobile",
    status: "offline"
  }
];

function getInitials(name) {
  return name
    .split(" ")
    .map(part => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return {
      date: "Today",
      time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    };
  } else if (diffDays === 1) {
    return {
      date: "Yesterday",
      time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    };
  } else {
    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      time: date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    };
  }
}

function UserRow({ user }) {
  const { date, time } = formatDateTime(user.lastLogin);
  const DeviceIcon = user.device === "Mobile" ? Smartphone : Monitor;

  return (
    <div className="flex items-center gap-3 py-3 px-2 hover:bg-muted/50 rounded-lg transition-colors">
      <div className="relative">
        <Avatar className="h-9 w-9">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback className="text-xs bg-primary/10 text-primary">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
            user.status === "online" ? "bg-green-500" : "bg-gray-400"
          }`}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium truncate">{user.name}</p>
          <Badge
            variant="outline"
            className={`text-xs ${
              user.status === "online"
                ? "border-green-200 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                : "border-gray-200 bg-gray-50 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400"
            }`}
          >
            {user.status === "online" ? "Online" : "Offline"}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
      </div>
      <div className="text-right shrink-0">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <DeviceIcon className="h-3 w-3" />
          <span>{user.device}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
          <Clock className="h-3 w-3" />
          <span>{date}, {time}</span>
        </div>
      </div>
    </div>
  );
}

export function UsersLoggedIn({ isVisible = true }) {
  if (!isVisible) return null;

  const onlineCount = loggedInUsers.filter(u => u.status === "online").length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogIn className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Users Logged In (Last 7 Days)</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              {onlineCount} Online
            </Badge>
            <Badge variant="outline">{loggedInUsers.length} Total</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px] pr-4">
          <div className="space-y-1">
            {loggedInUsers.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
