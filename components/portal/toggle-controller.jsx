"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Globe, CheckCircle2, XCircle } from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Hardcoded portals - cannot be modified by admin
const PORTALS = [
  {
    id: "bayut",
    name: "Bayut",
    description: "Publish your listing on Bayut platform",
  },
  {
    id: "property-finder",
    name: "Property Finder",
    description: "Publish your listing on Property Finder platform",
  },
  {
    id: "exclusive-links",
    name: "Exclusive Links Website",
    description: "Publish your listing on Exclusive Links Website",
  },
];

/**
 * ToggleController - Reusable component for managing portal publishing
 * 
 * @param {Object} props
 * @param {Object} props.listing - The listing object
 * @param {string} props.listing.id - Listing ID
 * @param {Object} props.listing.portals - Portal statuses object (e.g., { bayut: { status: "active", publishedAt: "..." } })
 * @param {boolean} props.canPublish - Whether the current user can publish (permission check)
 * @param {Function} props.onPublish - Callback when publishing (portalId, listingId) => Promise
 * @param {Function} props.onUnpublish - Callback when unpublishing (portalId, listingId) => Promise
 * @param {string} props.className - Additional CSS classes
 */
export default function ToggleController({
  listing,
  canPublish = true,
  onPublish,
  onUnpublish,
  className,
}) {
  const [portals, setPortals] = useState(() => {
    // Initialize portal statuses from listing data or default to unpublished
    return PORTALS.map((portal) => ({
      ...portal,
      status: listing?.portals?.[portal.id]?.status || "inactive", // "active" or "inactive"
      publishedAt: listing?.portals?.[portal.id]?.publishedAt || null,
    }));
  });

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    portal: null,
    action: null, // "publish" or "unpublish"
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const handleToggleClick = (portal, currentStatus) => {
    if (!canPublish) {
      showErrorToast("You don't have permission to publish listings", "Permission Denied");
      return;
    }

    const action = currentStatus === "active" ? "unpublish" : "publish";
    setConfirmDialog({
      open: true,
      portal,
      action,
    });
  };

  const handleConfirm = async () => {
    const { portal, action } = confirmDialog;
    
    if (!portal || !listing?.id) return;

    setIsProcessing(true);

    try {
      // Call the appropriate callback
      if (action === "publish" && onPublish) {
        await onPublish(portal.id, listing.id);
      } else if (action === "unpublish" && onUnpublish) {
        await onUnpublish(portal.id, listing.id);
      } else {
        // Fallback: Update state directly if no callbacks provided (for demo/testing)
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      // Update portal status
      setPortals((prev) =>
        prev.map((p) =>
          p.id === portal.id
            ? {
                ...p,
                status: action === "publish" ? "active" : "inactive",
                publishedAt: action === "publish" ? new Date().toISOString() : null,
              }
            : p
        )
      );

      showSuccessToast(
        `Listing ${action === "publish" ? "published" : "unpublished"} on ${portal.name} successfully`,
        "Success"
      );

      setConfirmDialog({ open: false, portal: null, action: null });
    } catch (error) {
      console.error(`Error ${action}ing listing:`, error);
      showErrorToast(
        `Failed to ${action} listing on ${portal.name}`,
        "Error"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (portalStatus) => {
    if (portalStatus === "active") {
      return (
        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Active
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="bg-gray-100 text-gray-600">
        <XCircle className="mr-1 h-3 w-3" />
        Inactive
      </Badge>
    );
  };

  return (
    <div className={className}>
      <div className="space-y-4">
        {portals.map((portal) => (
          <div
            key={portal.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold">{portal.name}</h3>
                  {getStatusBadge(portal.status)}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {portal.description}
                </p>
                {portal.publishedAt && portal.status === "active" && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Published on {new Date(portal.publishedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {portal.status === "active" ? "Published" : "Unpublished"}
                </span>
                <Switch
                  checked={portal.status === "active"}
                  onCheckedChange={() => handleToggleClick(portal, portal.status)}
                  disabled={!canPublish || isProcessing}
                  aria-label={`Toggle ${portal.name} publication`}
                />
              </div>
              <Button
                variant={portal.status === "active" ? "outline" : "default"}
                size="sm"
                onClick={() => handleToggleClick(portal, portal.status)}
                disabled={!canPublish || isProcessing}
              >
                {portal.status === "active" ? "Unpublish" : "Publish"}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => 
        setConfirmDialog({ ...confirmDialog, open })
      }>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action === "publish" ? "Publish Listing" : "Unpublish Listing"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.action === "publish" ? (
                <>
                  Are you sure you want to publish this listing on{" "}
                  <strong>{confirmDialog.portal?.name}</strong>? The listing will be visible on the portal.
                </>
              ) : (
                <>
                  Are you sure you want to unpublish this listing from{" "}
                  <strong>{confirmDialog.portal?.name}</strong>? The listing will no longer be visible on the portal.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              disabled={isProcessing}
              className={confirmDialog.action === "publish" 
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              }
            >
              {isProcessing 
                ? "Processing..." 
                : confirmDialog.action === "publish" 
                  ? "Publish" 
                  : "Unpublish"
              }
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
