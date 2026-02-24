"use client";

import * as React from "react";
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfDay,
  endOfDay,
  startOfYear,
  startOfWeek
} from "date-fns";
import { CalendarIcon, X } from "lucide-react";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const dateFilterPresets = [
  { name: "Today", value: "today" },
  { name: "Yesterday", value: "yesterday" },
  { name: "This Week", value: "thisWeek" },
  { name: "Last 7 Days", value: "last7Days" },
  { name: "Last 28 Days", value: "last28Days" },
  { name: "This Month", value: "thisMonth" },
  { name: "Last Month", value: "lastMonth" },
  { name: "This Year", value: "thisYear" }
];

const FormDateRangeController = ({
  name,
  form,
  label,
  placeholder = "Select date range",
  disabled,
  required,
  className,
  defaultValue,
  showPresets = true
}) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const handleQuickSelect = (from, to, onChange) => {
    onChange({ from, to });
    setCurrentMonth(from);
  };

  const changeHandle = (type, field) => {
    const today = new Date();

    switch (type) {
      case "today":
        handleQuickSelect(startOfDay(today), endOfDay(today), field.onChange);
        break;
      case "yesterday":
        const yesterday = subDays(today, 1);
        handleQuickSelect(startOfDay(yesterday), endOfDay(yesterday), field.onChange);
        break;
      case "thisWeek":
        const startOfCurrentWeek = startOfWeek(today);
        handleQuickSelect(startOfDay(startOfCurrentWeek), endOfDay(today), field.onChange);
        break;
      case "last7Days":
        const sevenDaysAgo = subDays(today, 6);
        handleQuickSelect(startOfDay(sevenDaysAgo), endOfDay(today), field.onChange);
        break;
      case "last28Days":
        const twentyEightDaysAgo = subDays(today, 27);
        handleQuickSelect(startOfDay(twentyEightDaysAgo), endOfDay(today), field.onChange);
        break;
      case "thisMonth":
        handleQuickSelect(startOfMonth(today), endOfDay(today), field.onChange);
        break;
      case "lastMonth":
        const lastMonth = subMonths(today, 1);
        handleQuickSelect(startOfMonth(lastMonth), endOfMonth(lastMonth), field.onChange);
        break;
      case "thisYear":
        const startOfCurrentYear = startOfYear(today);
        handleQuickSelect(startOfDay(startOfCurrentYear), endOfDay(today), field.onChange);
        break;
    }
  };

  return (
    <FormField
      control={form?.control}
      name={name}
      defaultValue={defaultValue}
      render={({ field, fieldState }) => {
        const date = field.value || undefined;

        return (
          <FormItem>
            {label && (
              <FormLabel className={fieldState.error ? "text-destructive" : ""}>
                {label}
                {required && <span className="text-destructive ml-1">*</span>}
              </FormLabel>
            )}
            <FormControl>
              <div className="relative w-full">
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    {isMobile ? (
                      <Button
                        variant="outline"
                        disabled={disabled}
                        className={cn(
                          "w-full justify-start text-left font-normal bg-bgSurface",
                          !date && "text-muted-foreground",
                          date?.from && "pr-9",
                          fieldState.error &&
                            "border-destructive focus-visible:ring-destructive",
                          className
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                        {date?.from ? (
                          date.to ? (
                            <span className="truncate">
                              {format(date.from, "dd MMM yyyy")} - {format(date.to, "dd MMM yyyy")}
                            </span>
                          ) : (
                            format(date.from, "dd MMM yyyy")
                          )
                        ) : (
                          <span>{placeholder}</span>
                        )}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        disabled={disabled}
                        className={cn(
                          "w-full justify-start text-left font-normal bg-white border-input",
                          !date && "text-muted-foreground",
                          date?.from && "pr-9",
                          fieldState.error &&
                            "border-destructive focus-visible:ring-destructive",
                          className
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                        {date?.from ? (
                          date.to ? (
                            <span className="truncate">
                              {format(date.from, "dd MMM yyyy")} - {format(date.to, "dd MMM yyyy")}
                            </span>
                          ) : (
                            format(date.from, "dd MMM yyyy")
                          )
                        ) : (
                          <span>{placeholder}</span>
                        )}
                      </Button>
                    )}
                  </PopoverTrigger>
                <PopoverContent className="w-auto" align="end">
                  <div className="flex flex-col lg:flex-row">
                    {showPresets && (
                      <div className="me-0 lg:me-4">
                        <ToggleGroup
                          type="single"
                          className="hidden w-28 flex-col lg:block"
                        >
                          {dateFilterPresets.map((item) => (
                            <ToggleGroupItem
                              key={item.value}
                              className="text-muted-foreground w-full"
                              value={item.value}
                              onClick={() => changeHandle(item.value, field)}
                              asChild
                            >
                              <Button className="justify-start rounded-md">
                                {item.name}
                              </Button>
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                        <Select
                          onValueChange={(value) => changeHandle(value, field)}
                        >
                          <SelectTrigger
                            className="mb-4 flex w-full lg:hidden"
                            size="sm"
                          >
                            <SelectValue placeholder="Select preset" />
                          </SelectTrigger>
                          <SelectContent>
                            {dateFilterPresets.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <div className="flex flex-col">
                      <Calendar
                        className={cn(
                          "border-s-0 py-0! ps-0! pe-0!",
                          showPresets && "lg:border-s lg:ps-4!"
                        )}
                        mode="range"
                        month={currentMonth}
                        selected={date}
                        onSelect={(newDate) => {
                          field.onChange(newDate);
                          if (newDate?.from) {
                            setCurrentMonth(newDate.from);
                          }
                        }}
                        onMonthChange={setCurrentMonth}
                      />
                      <div className="border-t mt-2 pt-2 px-2 flex gap-2">
                        {date?.from && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="flex-1 h-8 text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              field.onChange({ from: undefined, to: undefined });
                            }}
                          >
                            <X className="mr-1.5 h-4 w-4" />
                            Clear
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className={cn("h-8", date?.from ? "flex-1" : "w-full")}
                          onClick={() => setOpen(false)}
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
                </Popover>
                {date?.from && !disabled && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      field.onChange({ from: undefined, to: undefined });
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-sm hover:bg-muted text-muted-foreground hover:text-foreground z-10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default FormDateRangeController;
