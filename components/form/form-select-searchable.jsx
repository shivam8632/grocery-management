"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const FormSelectSearchableController = ({
  name,
  form,
  label,
  className,
  placeholder = "Select an option",
  options = [],
  disabled,
  onChange,
  required,
  dropdownClass,
  searchPlaceholder = "Search...",
  onSearch, // API function to call when search doesn't find results
  isLoading: externalLoading,
  emptyMessage = "No data found"
}) => {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [apiOptions, setApiOptions] = React.useState([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);
  const lastSearchedQuery = React.useRef("");

  const capitalizeFirst = (text = "") =>
    text.charAt(0).toUpperCase() + text.slice(1);

  // Combine initial options with API options
  const allOptions = React.useMemo(() => {
    const combined = [...options, ...apiOptions];
    // Remove duplicates based on value
    const unique = combined.reduce((acc, current) => {
      const x = acc.find(item => item.value === current.value);
      if (!x) {
        return acc.concat([current]);
      }
      return acc;
    }, []);
    return unique;
  }, [options, apiOptions]);

  // Filter options based on search query
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery) return allOptions;

    const query = searchQuery.toLowerCase();

    return allOptions.filter(option =>
      String(option.label ?? "")
        .toLowerCase()
        .includes(query) ||
      String(option.value ?? "")
        .toLowerCase()
        .includes(query)
    );
  }, [allOptions, searchQuery]);

  // Handle search when query changes and no results in initial data
  React.useEffect(() => {
    const searchWithAPI = async () => {
      if (!searchQuery || !onSearch || isSearching) return;
      if (searchQuery.length < 2) return;

      // prevent duplicate calls for same query
      if (lastSearchedQuery.current === searchQuery) return;

      // if local filter already has data, don't call API
      if (filteredOptions.length > 0) return;

      setIsSearching(true);
      lastSearchedQuery.current = searchQuery;

      try {
        const results = await onSearch(searchQuery);
        if (results && Array.isArray(results)) {
          setApiOptions(results);
        } else {
          setApiOptions([]);
        }
      } catch (error) {
        console.error("Error searching via API:", error);
        setApiOptions([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(searchWithAPI, 500);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, onSearch, filteredOptions.length, isSearching]);



  // Reset API options when search is cleared
  React.useEffect(() => {
    if (!searchQuery) {
      setApiOptions([]);
      lastSearchedQuery.current = "";
    }
  }, [searchQuery]);


  const selectedOption = allOptions.find(
    (option) => option.value === form.watch(name)
  );

  const isLoading = externalLoading || isSearching;

  return (
    <FormField
      control={form?.control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={dropdownClass}>
          {label && (
            <FormLabel>
              {label}
              {required && <span className="text-destructive ml-1">*</span>}
            </FormLabel>
          )}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className={cn(
                    "w-full justify-between border-color-grey h-9 rounded !bg-white !shadow-none",
                    fieldState.error ? "border-red-500" : "",
                    !field.value && "text-muted-foreground",
                    className
                  )}
                  disabled={disabled}
                >
                  {selectedOption
                    ? capitalizeFirst(selectedOption.label)
                    : placeholder}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
              <Command>
                <CommandInput
                  placeholder={searchPlaceholder}
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                />
                <CommandList>
                  {isLoading && (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm text-muted-foreground">
                        Searching...
                      </span>
                    </div>
                  )}
                  {!isLoading && filteredOptions.length === 0 && hasSearched && (
                    <CommandEmpty>{emptyMessage}</CommandEmpty>
                  )}
                  {!isLoading && filteredOptions.length === 0 && !hasSearched && (
                    <CommandEmpty>No options available.</CommandEmpty>
                  )}
                  {!isLoading && (
                    <CommandGroup>
                      {filteredOptions.map((option) => (
                        <CommandItem
                          key={option.value}
                          value={`${option.label} ${option.value}`}
                          onSelect={() => {
                            const newValue = option.value === field.value ? "" : option.value;
                            field.onChange(newValue === "" ? undefined : newValue);
                            onChange?.(newValue === "" ? undefined : newValue);
                            setOpen(false);
                            setSearchQuery("");
                          }}
                        >

                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              field.value === option.value
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          {option.icon ? (
                            <>
                              <option.icon className="mr-2 inline h-5 w-5" />
                              {capitalizeFirst(option.label)}
                            </>
                          ) : (
                            capitalizeFirst(option.label)
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FormSelectSearchableController;
