"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Loader2, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const DEBOUNCE_MS = 400;

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debouncedValue;
}

export default function LocationSearch({
  onSelect,
  placeholder = "Search for a location (e.g. Dubai Marina, UAE)",
  disabled = false,
  className,
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, DEBOUNCE_MS);
  const abortRef = useRef(null);

  const fetchResults = useCallback(async (searchQuery) => {
    const q = searchQuery?.trim();
    if (!q || q.length < 2) {
      setResults([]);
      return;
    }
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    setIsLoading(true);
    setResults([]);
    try {
      const params = new URLSearchParams({
        q: q,
        format: "json",
        limit: "8",
        addressdetails: "1",
      });
      const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
        method: "GET",
        headers: {
          "Accept-Language": "en",
          "User-Agent": "AppendixCRM-PropertyListing/1.0",
        },
        signal: abortRef.current.signal,
      });
      const data = await res.json();
      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== "AbortError") setResults([]);
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    fetchResults(debouncedQuery);
  }, [debouncedQuery, fetchResults]);

  const showDropdown = open && (query.trim().length >= 2 && (isLoading || results.length > 0));

  const handleSelect = (item) => {
    const lat = item.lat != null ? Number(item.lat) : null;
    const lon = item.lon != null ? Number(item.lon) : null;
    if (typeof onSelect === "function" && lat != null && lon != null) {
      onSelect(lat, lon);
    }
    setOpen(false);
    setQuery(item.display_name || "");
  };

  return (
    <div className={cn("space-y-1", className)}>
      <label className="text-sm font-medium">Search location</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setOpen(true)}
              placeholder={placeholder}
              disabled={disabled}
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {query.trim().length < 2 ? (
            <p className="py-4 px-3 text-sm text-muted-foreground text-center">
              Type at least 2 characters to search
            </p>
          ) : isLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Searching...</span>
            </div>
          ) : results.length === 0 ? (
            <p className="py-4 px-3 text-sm text-muted-foreground text-center">
              No results found
            </p>
          ) : (
            <ul className="max-h-64 overflow-auto py-1">
              {results.map((item, index) => (
                <li key={`${item.place_id ?? index}-${item.lat}-${item.lon}`}>
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2.5 text-sm hover:bg-muted focus:bg-muted outline-none"
                    onClick={() => handleSelect(item)}
                  >
                    <span className="line-clamp-2">{item.display_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
