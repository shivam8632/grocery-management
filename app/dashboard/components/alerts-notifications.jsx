"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, AlertCircle, CheckCircle, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const alerts = [
  {
    id: 1,
    type: "warning",
    title: "Listing Approval Required",
    message: "3 new listings are pending approval",
    time: "2 hours ago",
    icon: AlertCircle,
    color: "text-yellow-600"
  },
  {
    id: 2,
    type: "info",
    title: "New Inquiry Received",
    message: "Ahmed Al Mansoori submitted a new inquiry",
    time: "3 hours ago",
    icon: Info,
    color: "text-blue-600"
  },
  {
    id: 3,
    type: "success",
    title: "Property Sold",
    message: "Villa in Palm Jumeirah has been sold",
    time: "5 hours ago",
    icon: CheckCircle,
    color: "text-green-600"
  },
  {
    id: 4,
    type: "warning",
    title: "Task Reminder",
    message: "Follow up with client scheduled for today",
    time: "1 day ago",
    icon: Bell,
    color: "text-orange-600"
  },
  {
    id: 5,
    type: "info",
    title: "New Offer Received",
    message: "Offer received for property INQ-003",
    time: "1 day ago",
    icon: Info,
    color: "text-blue-600"
  }
];

export function AlertsNotifications() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Alerts & Notifications
          </CardTitle>
          <Badge variant="secondary">5</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <div
                key={alert.id}
                className="flex items-start gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors"
              >
                <div className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-muted ${alert.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold">{alert.title}</h4>
                  <p className="text-muted-foreground text-xs mt-1">{alert.message}</p>
                  <p className="text-muted-foreground text-xs mt-1">{alert.time}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            );
          })}
        </div>
        <Button variant="outline" className="w-full mt-4">
          View All Notifications
        </Button>
      </CardContent>
    </Card>
  );
}
