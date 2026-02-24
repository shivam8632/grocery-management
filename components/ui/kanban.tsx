"use client";

import { ReactNode } from "react";
import * as React from "react";

export function Board({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`flex gap-4 overflow-x-auto ${className || ""}`}>{children}</div>;
}

interface ColumnProps {
  children: ReactNode;
  className?: string;
  title?: string;
  value?: string;
  key?: string;
  [key: string]: any;
}

export function Column({ children, className, title, value, ...props }: ColumnProps) {
  return (
    <div className={`flex flex-col min-w-[300px] ${className || ""}`} {...props}>
      {title && <h3 className="font-semibold mb-4">{title}</h3>}
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

interface ColumnHandleProps {
  children?: ReactNode;
  className?: string;
  asChild?: boolean;
  [key: string]: any;
}

export function ColumnHandle({ children, className, asChild, ...props }: ColumnHandleProps) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { 
      ...props,
      className: `${className || ""} ${(children.props as any)?.className || ""}`.trim()
    } as any);
  }
  return <div className={`cursor-move ${className || ""}`} {...props}>{children}</div>;
}

interface ItemProps {
  children: ReactNode;
  className?: string;
  asChild?: boolean;
  [key: string]: any;
}

export function Item({ children, className, asChild, ...props }: ItemProps) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { 
      ...props,
      className: `${className || ""} ${(children.props as any)?.className || ""}`.trim()
    } as any);
  }
  return (
    <div className={`p-4 bg-card border rounded-lg ${className || ""}`} {...props}>
      {children}
    </div>
  );
}

interface RootProps {
  children: ReactNode;
  className?: string;
  value?: Record<string, any[]>;
  onValueChange?: (value: Record<string, any[]>) => void;
  getItemValue?: (item: any) => any;
  [key: string]: any;
}

export function Root({ children, className, value, onValueChange, getItemValue, ...props }: RootProps) {
  return <div className={className} {...props}>{children}</div>;
}

export function Overlay({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-50 ${className || ""}`}>{children}</div>;
}

// Legacy exports for backward compatibility
export const KanbanBoard = Board;
export const KanbanColumn = Column;
export const KanbanCard = Item;
