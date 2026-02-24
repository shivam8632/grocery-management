"use client";

import { Button } from "@/components/ui/button";

interface SuggestionProps {
  text?: string;
  children?: React.ReactNode;
  onClick: () => void;
  className?: string;
  key?: string | number;
  highlight?: string;
  size?: string;
  [key: string]: any; // Allow other props
}

export function Suggestion({ text, children, onClick, className, highlight, size, ...props }: SuggestionProps) {
  const content = children || text || "";
  const contentString = typeof content === 'string' ? content : String(content || '');
  
  // Filter out invalid Button props
  const { key, ...buttonProps } = props;
  
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className={`text-left justify-start ${className || ""}`}
      {...buttonProps}
    >
      {highlight && typeof contentString === 'string' ? (
        <span dangerouslySetInnerHTML={{ __html: contentString.replace(new RegExp(`(${highlight})`, 'gi'), '<mark>$1</mark>') }} />
      ) : (
        content
      )}
    </Button>
  );
}
