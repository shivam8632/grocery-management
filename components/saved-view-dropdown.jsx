"use client";

import { ChevronDown, List, Plus, LayoutGrid } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";


export function SavedViewDropdown({
  savedViews = [],
  selectedView = "none",
  onViewChange,
  onSaveView,
  onManageView,
}) {
  const currentView = selectedView && selectedView !== "none"
    ? savedViews.find((v) => `saved-view-${v.id}` === selectedView)
    : null;
  const triggerLabel = currentView ? currentView.name : "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-2" title="Save & Manage Views">
          <LayoutGrid className="h-4 w-4" />
          {triggerLabel}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48 max-h-[70vh] overflow-y-auto">
        <DropdownMenuItem
          onSelect={() => onViewChange?.("none")}
        >
          No view
        </DropdownMenuItem>
        {savedViews.map((v) => (
          <DropdownMenuItem
            key={v.id}
            onSelect={() => onViewChange?.(`saved-view-${v.id}`)}
          >
            {v.name}
          </DropdownMenuItem>
        ))}
        {(onSaveView || onManageView) && (
          <>
            <DropdownMenuSeparator />
            {onSaveView && (
              <DropdownMenuItem onSelect={onSaveView}>
                <Plus className="mr-2 h-4 w-4" />
                Save current view
              </DropdownMenuItem>
            )}
            {onManageView && (
              <DropdownMenuItem onSelect={onManageView}>
                <List className="mr-2 h-4 w-4" />
                Manage views
              </DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
