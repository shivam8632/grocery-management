"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Building2,
  Clock,
  Users,
  UserCheck,
  ShieldCheck,
  UserCircle,
  ListTodo,
  Handshake,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import Link from "next/link";

// Time period options
const TIME_PERIODS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "quarter", label: "This Quarter" },
  { value: "biannual", label: "Bi-Annually" },
  { value: "annual", label: "Annually" }
];

// KPI widget configuration
const KPI_WIDGETS = [
  {
    key: "totalListings",
    title: "Total Listings",
    icon: Building2,
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    href: "/dashboard/property"
  },
  {
    key: "pendingListings",
    title: "Pending Listings",
    icon: Clock,
    color: "text-amber-600",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
    href: "/dashboard/property?status=pending"
  },
  {
    key: "totalInquiries",
    title: "Total Inquiries",
    icon: Users,
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    href: "/dashboard/enquiries"
  },
  {
    key: "totalContacts",
    title: "Total Contacts",
    icon: UserCheck,
    color: "text-green-600",
    bgColor: "bg-green-100 dark:bg-green-900/30",
    href: "/dashboard/contacts"
  },
  {
    key: "adminUsers",
    title: "Admin Users",
    icon: ShieldCheck,
    color: "text-indigo-600",
    bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
    href: "/dashboard/users"
  },
  {
    key: "agents",
    title: "Agents",
    icon: UserCircle,
    color: "text-cyan-600",
    bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
    href: "/dashboard/agents"
  },
  {
    key: "todaysTasks",
    title: "Today's Tasks",
    icon: ListTodo,
    color: "text-orange-600",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    href: "/dashboard/tasks"
  },
  {
    key: "totalDeals",
    title: "Total Deals",
    icon: Handshake,
    color: "text-emerald-600",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    href: "/dashboard/offers?status=closed"
  }
];

// Mock data - Replace with API data
const getMockData = (period) => ({
  totalListings: { value: 1245, change: 12.5, changeType: "positive" },
  pendingListings: { value: 47, change: -5.2, changeType: "negative" },
  totalInquiries: { value: 892, change: 8.3, changeType: "positive" },
  totalContacts: { value: 2156, change: 15.7, changeType: "positive" },
  adminUsers: { value: 12, change: 0, changeType: "neutral" },
  agents: { value: 45, change: 4.5, changeType: "positive" },
  todaysTasks: { value: 28, change: -10, changeType: "negative" },
  totalDeals: { value: 156, change: 22.1, changeType: "positive" }
});

function KPICard({ widget, data, isVisible }) {
  if (!isVisible) return null;

  const Icon = widget.icon;
  const isPositive = data.changeType === "positive";
  const isNegative = data.changeType === "negative";

  return (
    <Link href={widget.href}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${widget.bgColor}`}>
              <Icon className={`h-5 w-5 ${widget.color}`} />
            </div>
            {data.change !== 0 && (
              <Badge
                variant="outline"
                className={`text-xs ${
                  isPositive
                    ? "text-green-600 border-green-200 bg-green-50"
                    : isNegative
                    ? "text-red-600 border-red-200 bg-red-50"
                    : "text-gray-600"
                }`}
              >
                {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                {Math.abs(data.change)}%
              </Badge>
            )}
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold">{data.value.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground mt-1">{widget.title}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function KPIWidgets({ visibleWidgets = {} }) {
  const [timePeriod, setTimePeriod] = useState("month");
  const data = getMockData(timePeriod);

  // Default all widgets to visible if not specified
  const getVisibility = (key) => {
    return visibleWidgets[key] !== undefined ? visibleWidgets[key] : true;
  };

  return (
    <div className="space-y-4">
      {/* Time Period Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Key Performance Indicators</h2>
        <Select value={timePeriod} onValueChange={setTimePeriod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            {TIME_PERIODS.map((period) => (
              <SelectItem key={period.value} value={period.value}>
                {period.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-4">
        {KPI_WIDGETS.map((widget) => (
          <KPICard
            key={widget.key}
            widget={widget}
            data={data[widget.key]}
            isVisible={getVisibility(widget.key)}
          />
        ))}
      </div>
    </div>
  );
}

// Export widget keys for widget management
export const KPI_WIDGET_KEYS = KPI_WIDGETS.map(w => ({ key: w.key, title: w.title }));
