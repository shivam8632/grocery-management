"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Settings2,
  LayoutDashboard,
  Building2,
  Clock,
  Users,
  UserCheck,
  ShieldCheck,
  UserCircle,
  ListTodo,
  Handshake,
  PieChart,
  Calendar,
  LogIn,
  Trophy,
  BarChart3,
  Eye,
  EyeOff
} from "lucide-react";
import { toast } from "sonner";

// Widget definitions with categories
const WIDGET_CATEGORIES = [
  {
    title: "KPI Widgets",
    description: "Key performance indicator tiles",
    widgets: [
      { key: "totalListings", label: "Total Listings", icon: Building2 },
      { key: "pendingListings", label: "Pending Listings", icon: Clock },
      { key: "totalInquiries", label: "Total Inquiries", icon: Users },
      { key: "totalContacts", label: "Total Contacts", icon: UserCheck },
      { key: "adminUsers", label: "Admin Users", icon: ShieldCheck },
      { key: "agents", label: "Agents", icon: UserCircle },
      { key: "todaysTasks", label: "Today's Tasks", icon: ListTodo },
      { key: "totalDeals", label: "Total Deals", icon: Handshake }
    ]
  },
  {
    title: "Charts & Analytics",
    description: "Visual data representations",
    widgets: [
      { key: "leadsPieChart", label: "Leads Pie Chart", icon: PieChart },
      { key: "performanceMetrics", label: "Performance Metrics", icon: BarChart3 }
    ]
  },
  {
    title: "Follow-Up & Tasks",
    description: "Task management widgets",
    widgets: [
      { key: "followUpManagement", label: "Follow-Up Management", icon: Calendar },
      { key: "todaysAgenda", label: "Today's Agenda", icon: ListTodo }
    ]
  },
  {
    title: "Team & Performance",
    description: "Team monitoring widgets",
    widgets: [
      { key: "usersLoggedIn", label: "Users Logged In", icon: LogIn },
      { key: "teamOverview", label: "Team Overview", icon: Users },
      { key: "leaderboard", label: "Leaderboard", icon: Trophy }
    ]
  }
];

// Get all widget keys
export const ALL_WIDGET_KEYS = WIDGET_CATEGORIES.flatMap(cat => cat.widgets.map(w => w.key));

// Default widget visibility (all visible)
export const DEFAULT_WIDGET_VISIBILITY = ALL_WIDGET_KEYS.reduce((acc, key) => {
  acc[key] = true;
  return acc;
}, {});

function WidgetToggleRow({ widget, isVisible, onToggle }) {
  const Icon = widget.icon;

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor={widget.key} className="text-sm font-medium cursor-pointer">
            {widget.label}
          </Label>
          {isVisible ? (
            <Eye className="h-3 w-3 shrink-0 text-green-500" />
          ) : (
            <EyeOff className="h-3 w-3 shrink-0 text-muted-foreground" />
          )}
        </div>
      </div>
      <Switch
        id={widget.key}
        checked={isVisible === true}
        onCheckedChange={() => onToggle(widget.key)}
        className="shrink-0"
      />
    </div>
  );
}

export function WidgetManagement({ widgetVisibility = DEFAULT_WIDGET_VISIBILITY, onVisibilityChange }) {
  // Ensure we always have a complete visibility object with defaults
  const normalizedVisibility = { ...DEFAULT_WIDGET_VISIBILITY, ...widgetVisibility };
  const [localVisibility, setLocalVisibility] = useState(normalizedVisibility);
  const [isOpen, setIsOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Update local state when prop changes, ensuring defaults
    setLocalVisibility({ ...DEFAULT_WIDGET_VISIBILITY, ...widgetVisibility });
  }, [widgetVisibility]);

  const handleToggle = (key) => {
    setLocalVisibility(prev => {
      const newVisibility = { ...prev, [key]: !prev[key] };
      setHasChanges(JSON.stringify(newVisibility) !== JSON.stringify(normalizedVisibility));
      return newVisibility;
    });
  };

  const handleShowAll = () => {
    const allVisible = { ...DEFAULT_WIDGET_VISIBILITY };
    setLocalVisibility(allVisible);
    setHasChanges(JSON.stringify(allVisible) !== JSON.stringify(normalizedVisibility));
  };

  const handleHideAll = () => {
    const allHidden = ALL_WIDGET_KEYS.reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {});
    setLocalVisibility(allHidden);
    setHasChanges(JSON.stringify(allHidden) !== JSON.stringify(normalizedVisibility));
  };

  const handleSave = () => {
    onVisibilityChange(localVisibility);
    setHasChanges(false);
    setIsOpen(false);

    // Log for debugging
    console.log("=== Widget Visibility Settings Saved ===");
    console.log("Visibility:", JSON.stringify(localVisibility, null, 2));
    console.log("========================================");

    toast.success("Dashboard widgets updated successfully");
  };

  const handleReset = () => {
    setLocalVisibility({ ...DEFAULT_WIDGET_VISIBILITY });
    setHasChanges(JSON.stringify(DEFAULT_WIDGET_VISIBILITY) !== JSON.stringify(normalizedVisibility));
  };

  const visibleCount = Object.values(localVisibility).filter(v => v === true).length;
  const totalCount = ALL_WIDGET_KEYS.length;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings2 className="h-4 w-4" />
          Manage Widgets
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[480px] flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <LayoutDashboard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <SheetTitle>Manage Dashboard Widgets</SheetTitle>
              <SheetDescription>
                Show or hide widgets on your dashboard
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-hidden px-6 py-4">
          {/* Quick Actions */}
          <div className="flex items-center justify-between mb-4">
            <Badge variant="secondary">
              {visibleCount}/{totalCount} visible
            </Badge>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShowAll}>
                Show All
              </Button>
              <Button variant="outline" size="sm" onClick={handleHideAll}>
                Hide All
              </Button>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-320px)]">
            <div className="space-y-6 pr-4">
              {WIDGET_CATEGORIES.map((category, index) => (
                <div key={category.title}>
                  {index > 0 && <Separator className="mb-4" />}
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold">{category.title}</h3>
                    <p className="text-xs text-muted-foreground">{category.description}</p>
                  </div>
                  <div className="space-y-1">
                    {category.widgets.map((widget) => (
                      <WidgetToggleRow
                        key={widget.key}
                        widget={widget}
                        isVisible={localVisibility[widget.key] === true}
                        onToggle={handleToggle}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        <SheetFooter className="border-t px-6 py-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            {hasChanges ? "Save Changes" : "No Changes"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// Hook to manage widget visibility with localStorage persistence
export function useWidgetVisibility() {
  const [visibility, setVisibility] = useState(() => ({ ...DEFAULT_WIDGET_VISIBILITY }));
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load from localStorage on mount
    const saved = localStorage.getItem("dashboard-widget-visibility");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge with defaults to handle new widgets
        setVisibility({ ...DEFAULT_WIDGET_VISIBILITY, ...parsed });
      } catch (e) {
        console.error("Failed to parse widget visibility settings", e);
        setVisibility({ ...DEFAULT_WIDGET_VISIBILITY });
      }
    } else {
      // No saved settings, use defaults
      setVisibility({ ...DEFAULT_WIDGET_VISIBILITY });
    }
    setIsLoaded(true);
  }, []);

  const updateVisibility = (newVisibility) => {
    const mergedVisibility = { ...DEFAULT_WIDGET_VISIBILITY, ...newVisibility };
    setVisibility(mergedVisibility);
    localStorage.setItem("dashboard-widget-visibility", JSON.stringify(mergedVisibility));
  };

  return { visibility, updateVisibility, isLoaded };
}
