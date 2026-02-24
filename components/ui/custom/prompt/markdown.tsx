"use client";

import { ReactNode } from "react";

interface MarkdownProps {
  content?: string;
  children?: ReactNode;
  className?: string;
}

export function Markdown({ content, children, className }: MarkdownProps) {
  if (children) {
    return <div className={`prose prose-sm max-w-none ${className || ""}`}>{children}</div>;
  }
  return (
    <div 
      className={`prose prose-sm max-w-none ${className || ""}`}
      dangerouslySetInnerHTML={{ __html: content || "" }}
    />
  );
}
