"use client";

interface PromptLoaderProps {
  variant?: string;
  className?: string;
}

export function PromptLoader({ variant, className }: PromptLoaderProps) {
  return (
    <div className={`flex items-center justify-center p-4 ${className || ""}`}>
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
    </div>
  );
}
