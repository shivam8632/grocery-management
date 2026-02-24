"use client";

import { ReactNode } from "react";

interface ResizablePanelGroupProps {
  children: ReactNode;
  className?: string;
  direction?: "horizontal" | "vertical";
  onLayout?: (sizes: number[]) => void;
  [key: string]: any;
}

export function ResizablePanelGroup({ children, className, direction = "horizontal", onLayout, ...props }: ResizablePanelGroupProps) {
  return (
    <div className={`flex ${direction === "horizontal" ? "flex-row" : "flex-col"} ${className || ""}`} {...props}>
      {children}
    </div>
  );
}

interface ResizablePanelProps {
  children: ReactNode;
  className?: string;
  defaultSize?: number;
  hidden?: boolean;
  collapsedSize?: number;
  collapsible?: boolean;
  minSize?: number;
  maxSize?: number;
  onCollapse?: () => void;
  onResize?: () => void;
  [key: string]: any;
}

export function ResizablePanel({ children, className, defaultSize, hidden, collapsedSize, collapsible, minSize, maxSize, onCollapse, onResize, ...props }: ResizablePanelProps) {
  if (hidden) return null;
  return <div className={className} {...props}>{children}</div>;
}

interface ResizableHandleProps {
  className?: string;
  hidden?: boolean;
  withHandle?: boolean;
  [key: string]: any;
}

export function ResizableHandle({ className, hidden, withHandle, ...props }: ResizableHandleProps) {
  if (hidden) return null;
  return <div className={`w-1 bg-border cursor-col-resize ${className || ""}`} {...props} />;
}
