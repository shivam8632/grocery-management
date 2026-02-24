"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface AdvanceFilterSidebarProps {
  /** When true, sidebar is visible and full width; when false, animates to zero width */
  open?: boolean;
  /** Sidebar title */
  title?: string;
  /** Optional description below the title */
  description?: string;
  /** Called when the close (X) button is clicked */
  onClose: () => void;
  /** Filter form content (scrollable area) */
  children: React.ReactNode;
  /** Optional custom footer. If not set and onClear is provided, a default "Clear" button is shown */
  footer?: React.ReactNode;
  /** If provided and footer is not set, shows a default "Clear filters" button that calls this */
  onClear?: () => void;
  /** Label for the default clear button when onClear is used */
  clearLabel?: string;
  /** Additional class for the aside wrapper */
  className?: string;
}

const DEFAULT_TITLE = "Advanced Filters";
const DEFAULT_CLEAR_LABEL = "Clear Filters";

export function AdvanceFilterSidebar({
  open = true,
  title = DEFAULT_TITLE,
  description,
  onClose,
  children,
  footer,
  onClear,
  clearLabel = DEFAULT_CLEAR_LABEL,
  className,
}: AdvanceFilterSidebarProps) {
  const defaultFooter =
    onClear != null && footer == null ? (
      <Button variant="outline" className="w-full" onClick={onClear}>
        <X className="mr-2 h-4 w-4" />
        {clearLabel}
      </Button>
    ) : null;

  const renderedFooter = footer ?? defaultFooter;

  return (
    <aside
      className={cn(
        "shrink-0 bg-background flex flex-col overflow-hidden transition-[width,opacity] ease-in-out",
        open
          ? "w-(--sidebar-width) min-w-[16rem] opacity-100 duration-500"
          : "w-0 min-w-0 opacity-0 pointer-events-none duration-300",
        className
      )}
    >
      <Card className="gap-2 flex flex-col h-full">
        <CardHeader className="gap-1">
          <CardTitle className="flex items-center justify-between">
            {title}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="px-0 flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-h-[74vh] overflow-scroll">
            {children}
          </div>
          {renderedFooter != null && (
            <div className="border-t px-4 py-3 shrink-0">{renderedFooter}</div>
          )}
        </CardContent>
      </Card>
    </aside>
  );
}
