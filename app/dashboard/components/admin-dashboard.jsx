"use client";

import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import {
  KPIWidgets,
  LeadsPieChart,
  FollowUpManagement,
  UsersLoggedIn,
  TeamOverview,
  Leaderboard,
  DashboardPopups,
  WidgetManagement,
  useWidgetVisibility,
  PerformanceMetrics
} from "./index";

export function AdminDashboard() {
  const { visibility, updateVisibility, isLoaded } = useWidgetVisibility();

  // Don't render until visibility settings are loaded
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Check if any team widgets are visible
  const hasTeamWidgets = visibility.usersLoggedIn || visibility.teamOverview || visibility.leaderboard;
  const visibleTeamWidgetsCount = [visibility.usersLoggedIn, visibility.teamOverview, visibility.leaderboard].filter(Boolean).length;

  // Determine grid columns for team section based on visible widgets
  const getTeamGridClass = () => {
    if (visibleTeamWidgetsCount === 1) return "lg:grid-cols-1";
    if (visibleTeamWidgetsCount === 2) return "lg:grid-cols-2";
    return "lg:grid-cols-3";
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Popups (New Leads, Deal Closed) */}
      <DashboardPopups />

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor your real estate business performance at a glance
          </p>
        </div>
        <div className="flex items-center gap-3">
      
          <WidgetManagement
            widgetVisibility={visibility}
            onVisibilityChange={updateVisibility}
          />
        </div>
      </div>

      {/* KPI Widgets Section */}
      <KPIWidgets visibleWidgets={visibility} />

      {/* Charts Row - Leads Pie Chart + Performance Metrics */}
      {(visibility.leadsPieChart || visibility.performanceMetrics) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {visibility.leadsPieChart && <LeadsPieChart isVisible={true} />}
          {visibility.performanceMetrics && <PerformanceMetrics />}
        </div>
      )}

      {/* Follow-Up Management Section */}
      {visibility.followUpManagement && <FollowUpManagement isVisible={true} />}

      {/* Team Section - Users Logged In + Team Overview + Leaderboard */}
      {hasTeamWidgets && (
        <div className={`grid gap-6 ${getTeamGridClass()}`}>
          {visibility.usersLoggedIn && (
            <UsersLoggedIn isVisible={true} />
          )}
          {visibility.teamOverview && (
            <TeamOverview isVisible={true} />
          )}
          {visibility.leaderboard && (
            <Leaderboard isVisible={true} />
          )}
        </div>
      )}
    </div>
  );
}
