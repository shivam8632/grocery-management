"use client";

import { useState } from "react";
import { getProductImageUrl } from "@/lib/product-images";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = { sm: "h-10 w-10 rounded-lg", md: "h-16 w-16 rounded-xl", lg: "h-24 w-24 rounded-2xl" };

export function ProductImage({ src, alt, className, size = "md" }: ProductImageProps) {
  const [error, setError] = useState(false);
  const resolvedSrc = error || !src ? getProductImageUrl(alt) : src;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden bg-muted",
        sizeClasses[size],
        className
      )}>
      <img
        src={resolvedSrc}
        alt={alt}
        className="aspect-square h-full w-full object-cover"
        loading="lazy"
        onError={() => setError(true)}
      />
    </div>
  );
}
