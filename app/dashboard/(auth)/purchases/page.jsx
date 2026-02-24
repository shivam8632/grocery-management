"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

export default function PurchasesPage() {
  const products = useGroceryStore((s) => s.products);
  const suppliers = useGroceryStore((s) => s.suppliers);
  const addPurchase = useGroceryStore((s) => s.addPurchase);

  const [supplierId, setSupplierId] = useState("");
  const [purchaseItems, setPurchaseItems] = useState([{ productId: "", quantity: 1, unitCost: 0 }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addRow = () => {
    setPurchaseItems([...purchaseItems, { productId: "", quantity: 1, unitCost: 0 }]);
  };

  const updateRow = (index, field, value) => {
    setPurchaseItems(
      purchaseItems.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const removeRow = (index) => {
    if (purchaseItems.length <= 1) return;
    setPurchaseItems(purchaseItems.filter((_, i) => i !== index));
  };

  const submitPurchase = () => {
    const supplier = suppliers.find((s) => s.id === supplierId);
    if (!supplier) {
      toast.error("Select a supplier");
      return;
    }
    const validItems = purchaseItems.filter(
      (r) => r.productId && r.quantity > 0 && r.unitCost >= 0
    );
    if (validItems.length === 0) {
      toast.error("Add at least one product");
      return;
    }
    const items = validItems.map((r) => {
      const p = products.find((x) => x.id === r.productId);
      return {
        productId: r.productId,
        productName: p?.name || "",
        quantity: r.quantity,
        unitCost: r.unitCost,
        total: r.quantity * r.unitCost
      };
    });
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    addPurchase({
      supplierId: supplier.id,
      supplierName: supplier.name,
      items,
      subtotal,
      taxAmount: 0,
      total: subtotal,
      status: "paid",
      paidAmount: subtotal
    });
    toast.success("Purchase recorded. Inventory updated.");
    setSupplierId("");
    setPurchaseItems([{ productId: "", quantity: 1, unitCost: 0 }]);
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="crm-h1">Record Purchase</h1>
          <p className="crm-caption mt-1">Record stock purchases and update inventory</p>
        </div>
      </div>

      <Card className="border border-[var(--border)]">
        <CardHeader>
          <CardTitle>Purchase Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Supplier</label>
            <Select value={supplierId} onValueChange={setSupplierId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Items</label>
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <Plus className="h-4 w-4" />
                Add Row
              </Button>
            </div>
            <div className="mt-2 space-y-2">
              {purchaseItems.map((row, i) => (
                <div key={i} className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Select
                      value={row.productId}
                      onValueChange={(v) => updateRow(i, "productId", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} ({p.sku})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={row.quantity}
                    onChange={(e) => updateRow(i, "quantity", Number(e.target.value) || 0)}
                    className="w-20"
                  />
                  <Input
                    type="number"
                    placeholder="Cost"
                    value={row.unitCost || ""}
                    onChange={(e) => updateRow(i, "unitCost", Number(e.target.value) || 0)}
                    className="w-24"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(i)}
                    disabled={purchaseItems.length <= 1}>
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={submitPurchase} disabled={isSubmitting || !supplierId}>
            {isSubmitting ? "Saving…" : "Record Purchase"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
