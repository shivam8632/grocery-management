"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export function useUrlSyncFilters<T extends Record<string, string>>(
  values: T,
  keysToSync: (keyof T)[],
  defaultValues: Partial<T> = {}
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMounted = useRef(false);

  useEffect(() => {
    // Prevent running on initial mount
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    let changed = false;

    keysToSync.forEach((key) => {
      const value = values[key as string];
      const defaultVal = defaultValues[key as string];

      if (value && value !== defaultVal) {
        if (params.get(key as string) !== String(value)) {
          params.set(key as string, String(value));
          changed = true;
        }
      } else {
        if (params.has(key as string)) {
          params.delete(key as string);
          changed = true;
        }
      }
    });

    if (changed) {
      // Use replace + shallow = no full navigation
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [values, keysToSync, defaultValues, router, pathname, searchParams]);
}