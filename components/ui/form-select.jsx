"use client";

import * as React from "react";
import { useFormContext } from "react-hook-form";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";


export function FilterDropdown({
  name,
  label,
  value,
  options,
  searchablePlaceholder = "Search...",
}) {
  const methods = useFormContext();

  if (!methods) {
    throw new Error("FilterDropdown must be used inside FormProvider");
  }

  const { setValue } = methods;

  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? label;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <PlusCircle />
          {selectedLabel}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-52 p-0">
        <Command>
          <CommandInput
            placeholder={searchablePlaceholder}
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>No option found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={(currentValue) =>
                    setValue(name, currentValue)
                  }
                >
                  <div className="flex items-center space-x-3 py-1">
                    <Checkbox
                      checked={value === option.value}
                      onCheckedChange={() =>
                        setValue(name, option.value)
                      }
                      id={`${name}-${option.value}`}
                    />
                    <label
                      htmlFor={`${name}-${option.value}`}
                      className="leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {option.label}
                    </label>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
