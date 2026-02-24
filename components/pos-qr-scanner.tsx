"use client";

import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";

export function PosQrScanner({
  open,
  onClose,
  onScan
}: {
  open: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
}) {
  const scannerRef = useRef<{ clear: () => Promise<void> } | null>(null);
  const containerId = "pos-qr-reader";

  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let scanner: any = null;
    const init = async () => {
      const { Html5QrcodeScanner } = await import("html5-qrcode");
      const el = document.getElementById(containerId);
      if (!el) return;

      scanner = new Html5QrcodeScanner(
        containerId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true
        },
        false
      );

      scanner.render(
        (decodedText: string) => {
          onScan(decodedText);
          scanner?.clear().catch(() => { });
          onClose();
        },
        () => { }
      );
      scannerRef.current = scanner as { clear: () => Promise<void> };
    };

    init();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => { });
        scannerRef.current = null;
      }
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Scan QR Code</DialogTitle>
          <DialogDescription>
            Scan a product QR code to add it to the cart. Use camera or upload an image.
          </DialogDescription>
        </DialogHeader>
        <div id={containerId} className="min-h-[240px] rounded-lg overflow-hidden [&_.qr-shaded-region]:border-[#16A34A]" />
      </DialogContent>
    </Dialog>
  );
}
