"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

export function FilterByFieldsSection({ children, defaultOpen = true, className }) {
  return (
    <Collapsible defaultOpen={defaultOpen} className={cn("pt-3", className)}>
      <CollapsibleTrigger className="flex w-full items-center gap-2 py-0 font-medium text-sm hover:underline [&[data-state=open]>svg]:rotate-180">
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform" />
        Filter By Fields
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3 space-y-4">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
