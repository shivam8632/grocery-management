"use client";

import { useEffect } from "react";

/**
 * Hydration Fix Component
 * 
 * Removes browser extension injected attributes that cause hydration mismatches.
 * These attributes (like bis_skin_checked from Bitwarden) are added by extensions
 * after server-side rendering but before React hydration, causing mismatches.
 */
export function HydrationFix() {
  useEffect(() => {
    // Remove extension-injected attributes that cause hydration mismatches
    const removeExtensionAttributes = () => {
      const allElements = document.querySelectorAll("*");
      const extensionAttributes = [
        "bis_skin_checked",
        "data-new-gr-c-s-check-loaded",
        "data-gr-ext-installed",
      ];
      
      allElements.forEach((el) => {
        extensionAttributes.forEach((attr) => {
          if (el.hasAttribute(attr)) {
            el.removeAttribute(attr);
          }
        });
      });
    };

    // Run on mount to clean up any attributes added before hydration
    removeExtensionAttributes();

    // Also set up a MutationObserver to remove attributes as they're added
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes") {
          const target = mutation.target as Element;
          const extensionAttributes = [
            "bis_skin_checked",
            "data-new-gr-c-s-check-loaded",
            "data-gr-ext-installed",
          ];
          extensionAttributes.forEach((attr) => {
            if (target.hasAttribute(attr)) {
              target.removeAttribute(attr);
            }
          });
        }
      });
    });

    // Observe the entire document for attribute changes
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        "bis_skin_checked",
        "data-new-gr-c-s-check-loaded",
        "data-gr-ext-installed",
      ],
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return null;
}
