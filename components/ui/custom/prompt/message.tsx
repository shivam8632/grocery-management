"use client";

import { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface MessageProps {
  children: ReactNode;
  className?: string;
}

export function Message({ children, className }: MessageProps) {
  return <div className={`message ${className || ""}`}>{children}</div>;
}

export function MessageContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`message-content ${className || ""}`}>{children}</div>;
}

export function MessageActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`message-actions ${className || ""}`}>{children}</div>;
}

interface MessageActionProps {
  children: ReactNode;
  tooltip?: string;
  delayDuration?: number;
  onClick?: () => void;
  className?: string;
  [key: string]: any; // Allow other props
}

export function MessageAction({ children, className, tooltip, delayDuration, onClick, ...props }: MessageActionProps) {
  const button = (
    <button 
      className={className} 
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );

  if (tooltip) {
    return (
      <TooltipProvider delayDuration={delayDuration}>
        <Tooltip>
          <TooltipTrigger asChild>
            {button}
          </TooltipTrigger>
          <TooltipContent>
            <p>{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return button;
}
