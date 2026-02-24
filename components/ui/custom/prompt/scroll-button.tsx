"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { RefObject, useEffect, useState } from "react";

interface PromptScrollButtonProps {
  onClick?: () => void;
  containerRef?: RefObject<HTMLDivElement | null>;
  scrollRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

export function PromptScrollButton({ onClick, containerRef, scrollRef, className }: PromptScrollButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!containerRef?.current || !scrollRef?.current) return;

    const container = containerRef.current;
    const scroll = scrollRef.current;

    const handleScroll = () => {
      const containerBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
      setIsVisible(containerBottom > 100);
    };

    container.addEventListener("scroll", handleScroll);
    handleScroll(); // Check initial state

    return () => container.removeEventListener("scroll", handleScroll);
  }, [containerRef, scrollRef]);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (scrollRef?.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!isVisible) return null;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleClick}
      className={`rounded-full ${className || ""}`}
    >
      <ChevronDown className="h-4 w-4" />
    </Button>
  );
}
