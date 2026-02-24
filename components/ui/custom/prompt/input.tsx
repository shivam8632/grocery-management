"use client";

import { forwardRef, ReactNode } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onValueChange?: (value: string) => void;
  onSubmit?: () => void | Promise<void>;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, onValueChange, onSubmit, onChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onValueChange) {
        onValueChange(e.target.value);
      }
      if (onChange) {
        onChange(e);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && onSubmit) {
        e.preventDefault();
        onSubmit();
      }
      if (props.onKeyDown) {
        props.onKeyDown(e);
      }
    };

    return (
      <input
        ref={ref}
        className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ""}`}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export function PromptInputTextarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Textarea className={className} {...props} />;
}

export function PromptInputActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`flex items-center gap-2 ${className || ""}`}>{children}</div>;
}

interface PromptInputActionProps {
  children: ReactNode;
  tooltip?: string;
  className?: string;
  onClick?: () => void;
  [key: string]: any;
}

export function PromptInputAction({ children, tooltip, className, onClick, ...props }: PromptInputActionProps) {
  const button = (
    <Button className={className} onClick={onClick} {...props}>
      {children}
    </Button>
  );

  if (tooltip) {
    const { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } = require("@/components/ui/tooltip");
    return (
      <TooltipProvider>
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
