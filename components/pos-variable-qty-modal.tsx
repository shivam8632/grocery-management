"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Product } from "@/store/grocery-store";

// 1000 ml = 1 L, 1000 g = 1 kg. Base unit: kg for weight, L for volume.
function parseQuantity(
  value: string | number,
  pricingType: string,
  unit: string
): number {
  const str = String(value).trim().toLowerCase();
  let num = parseFloat(str.replace(/[^\d.]/g, "")) || 0;
  if (str.endsWith("g") || str.endsWith("gram") || str.endsWith("grams")) {
    return num / 1000;
  }
  if (str.endsWith("ml") || str.endsWith("milliliter") || str.endsWith("millilitre")) {
    return num / 1000;
  }
  if (pricingType === "weight" && unit === "g") return num / 1000;
  if (pricingType === "volume" && unit === "ml") return num / 1000;
  return num;
}

function formatUnitDisplay(qty: number, pricingType: string, unit: string): string {
  if (pricingType === "weight") {
    if (unit === "g") return `${(qty * 1000).toFixed(0)} g`;
    return `${Number(qty).toFixed(2)} kg`;
  }
  if (pricingType === "volume") {
    if (unit === "ml") return `${(qty * 1000).toFixed(0)} ml`;
    if (qty >= 1) return `${Number(qty).toFixed(2)} L`;
    return `${(qty * 1000).toFixed(0)} ml`;
  }
  return String(qty);
}

function getPriceUnitLabel(pricingType: string, unit: string): string {
  const u = (unit || "").toLowerCase();
  if (pricingType === "weight") return u === "g" ? "/g" : "/kg";
  if (pricingType === "volume") return u === "ml" ? "/ml" : "/L";
  return "";
}

interface PosVariableQtyModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  onAdd: (opts: { quantity: number; total: number; unitDisplay: string }) => void;
}

export function PosVariableQtyModal({ open, onClose, product, onAdd }: PosVariableQtyModalProps) {
  const pricingType = product?.pricingType ?? "fixed";
  const unit = (product?.unit || "kg").toLowerCase();
  const pricePerUnit = product?.sellingPrice ?? 0;
  const maxStock = product?.stockQuantity ?? 999;

  const [mode, setMode] = useState<"qty" | "amount">("qty");
  const [inputValue, setInputValue] = useState("");
  const [calculatedQty, setCalculatedQty] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setInputValue("");
      setCalculatedQty(null);
      setMode(pricingType === "amount" ? "amount" : "qty");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, pricingType]);

  const handleInputChange = (v: string) => {
    setInputValue(v);
    if (pricingType === "amount" && mode === "amount") {
      const amt = parseFloat(v) || 0;
      if (amt > 0 && pricePerUnit > 0) {
        const qty = Math.round((amt / pricePerUnit) * 100) / 100;
        setCalculatedQty(Math.min(qty, maxStock));
      } else {
        setCalculatedQty(null);
      }
    }
  };

  const handleAdd = () => {
    if (!product || pricePerUnit <= 0) return;

    let quantity = 0;
    let total = 0;

    if (pricingType === "amount" && mode === "amount") {
      const amt = parseFloat(inputValue) || 0;
      if (amt <= 0) return;
      quantity = Math.round((amt / pricePerUnit) * 100) / 100;
      total = amt;
    } else {
      quantity = parseQuantity(inputValue, pricingType, unit);
      if (quantity <= 0) return;
      total = Math.round(quantity * pricePerUnit * 100) / 100;
    }

    if (quantity > maxStock) return;

    const unitDisplay = formatUnitDisplay(quantity, pricingType, unit);
    onAdd({ quantity, total, unitDisplay });
    onClose();
  };

  const priceLabel = getPriceUnitLabel(pricingType, unit);
  const isAmountMode = pricingType === "amount" || mode === "amount";
  const showAmountToggle = pricingType === "amount" || pricingType === "volume";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md" showCloseIcon>
        <DialogHeader>
          <DialogTitle>{product?.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            ₹{pricePerUnit}{priceLabel} • Stock: {maxStock} {unit}
          </p>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {showAmountToggle && (
            <div className="flex gap-2">
              <Button
                variant={mode === "qty" ? "default" : "outline"}
                size="sm"
                onClick={() => setMode("qty")}
              >
                By Qty
              </Button>
              <Button
                variant={mode === "amount" ? "default" : "outline"}
                size="sm"
                onClick={() => setMode("amount")}
              >
                By Amount (₹)
              </Button>
            </div>
          )}
          <div>
            <Label>
              {isAmountMode ? "Amount (₹)" : pricingType === "weight" ? "Weight (kg or g)" : "Quantity (L or ml)"}
            </Label>
            <Input
              ref={inputRef}
              type="text"
              inputMode="decimal"
              placeholder={isAmountMode ? "e.g. 50" : pricingType === "weight" ? "e.g. 1.5 or 500g" : "e.g. 0.5 or 500ml"}
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="mt-2 h-14 text-xl font-mono"
            />
            {isAmountMode && calculatedQty != null && calculatedQty > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                = {formatUnitDisplay(calculatedQty, pricingType, unit)}
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleAdd} disabled={!inputValue.trim()}>
            Add to Cart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
