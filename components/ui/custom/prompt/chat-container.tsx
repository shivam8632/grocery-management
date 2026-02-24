"use client";

import { ReactNode, RefObject, forwardRef } from "react";

interface ChatContainerProps {
  children: ReactNode;
  className?: string;
  scrollToRef?: RefObject<HTMLDivElement | null>;
}

export const ChatContainer = forwardRef<HTMLDivElement, ChatContainerProps>(
  ({ children, className, scrollToRef }, ref) => {
    return (
      <div ref={ref} className={`flex flex-col h-full ${className || ""}`}>
        {children}
      </div>
    );
  }
);
ChatContainer.displayName = "ChatContainer";
