"use client";

import { ReactNode } from "react";

interface TimelineProps {
  children: ReactNode;
  className?: string;
  defaultValue?: number;
  [key: string]: any;
}

export function Timeline({ children, className, defaultValue, ...props }: TimelineProps) {
  return <div className={className} {...props}>{children}</div>;
}

interface TimelineItemProps {
  children: ReactNode;
  className?: string;
  step?: number;
  [key: string]: any;
}

export function TimelineItem({ children, className, step, ...props }: TimelineItemProps) {
  return <div className={className} data-step={step} {...props}>{children}</div>;
}

export function TimelineSeparator({ className }: { className?: string }) {
  return <div className={className} />;
}

export function TimelineIndicator({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function TimelineHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function TimelineTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={className}>{children}</h3>;
}

export function TimelineContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function TimelineDate({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
