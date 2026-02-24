"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, Printer } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/store/grocery-store";

const QR_API = "https://api.qrserver.com/v1/create-qr-code";

export function ProductQrDialog({
  product,
  open,
  onOpenChange
}: {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!product) return null;

  const qrData = JSON.stringify({ id: product.id });
  const qrUrl = `${QR_API}?size=200x200&data=${encodeURIComponent(qrData)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(qrData);
    toast.success("QR data copied to clipboard");
  };

  const handlePrint = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html><html><head><title>Product QR - ${product.name}</title>
      <style>body{font-family:sans-serif;padding:24px;text-align:center;max-width:300px;margin:0 auto}
      h2{font-size:16px;margin-bottom:8px}
      p{color:#666;font-size:12px;margin-top:12px}
      img{display:block;margin:16px auto;border:1px solid #ddd;border-radius:8px}</style></head><body>
      <h2>${product.name}</h2>
      <p>₹${product.sellingPrice} | ${product.sku}</p>
      <img src="${qrUrl}" width="200" height="200" alt="QR Code" />
      <p>Scan at POS to add to cart</p>
      </body></html>
    `);
    w.document.close();
    w.print();
    w.close();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Product QR Code</DialogTitle>
          <DialogDescription>
            Scan this QR at POS to add <strong>{product.name}</strong> to the cart.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4">
          <img
            src={qrUrl}
            alt="Product QR Code"
            className="rounded-lg border border-gray-200 p-2 bg-white"
            width={200}
            height={200}
          />
          <p className="rounded-lg bg-muted px-3 py-2 font-mono text-xs break-all">{qrData}</p>
          <div className="flex gap-2 w-full">
            <Button variant="outline" size="sm" className="flex-1" onClick={handleCopy}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Data
            </Button>
            <Button size="sm" className="flex-1" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
