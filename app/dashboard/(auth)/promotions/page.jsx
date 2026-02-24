"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Package, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGroceryStore } from "@/store/grocery-store";
import { formatCountdown } from "@/lib/promotions";
import { CATEGORY_LABELS } from "@/lib/promotions";
import { toast } from "sonner";

export default function PromotionsPage() {
  const promotions = useGroceryStore((s) => s.promotions);
  const products = useGroceryStore((s) => s.products);
  const updatePromotion = useGroceryStore((s) => s.updatePromotion);
  const deletePromotion = useGroceryStore((s) => s.deletePromotion);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState(null);

  const getAffectedProducts = (promo) => {
    if (promo.type === "product" && promo.productId) {
      const p = products.find((x) => x.id === promo.productId);
      return p ? [p] : [];
    }
    if (promo.type === "category" && promo.category) {
      return products.filter((p) => p.category === promo.category);
    }
    return [];
  };

  const columns = [
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5">
          {row.original.type === "product" ? (
            <Package className="text-muted-foreground h-4 w-4" />
          ) : (
            <Layers className="text-muted-foreground h-4 w-4" />
          )}
          {row.original.type === "product" ? "Product" : "Category"}
        </span>
      )
    },
    { accessorKey: "name", header: "Name" },
    {
      accessorKey: "scope",
      header: "Scope",
      cell: ({ row }) => {
        const p = row.original;
        if (p.type === "product" && p.productId) {
          const prod = products.find((x) => x.id === p.productId);
          return prod ? prod.name : p.productId;
        }
        return CATEGORY_LABELS[p.category] || p.category || "-";
      }
    },
    {
      accessorKey: "discount",
      header: "Discount",
      cell: ({ row }) => {
        const p = row.original;
        return p.discountType === "percentage"
          ? `${p.discountValue}% OFF`
          : `₹${p.discountValue} OFF`;
      }
    },
    {
      accessorKey: "dates",
      header: "Valid",
      cell: ({ row }) => {
        const p = row.original;
        if (!p.startDate && !p.endDate) return "Always";
        const parts = [];
        if (p.startDate) parts.push(p.startDate);
        if (p.endDate) parts.push(p.endDate);
        return parts.join(" → ");
      }
    },
    {
      accessorKey: "countdown",
      header: "Countdown",
      cell: ({ row }) => {
        const p = row.original;
        if (!p.endDate) return "-";
        return (
          <span
            className={
              new Date(p.endDate) < new Date() ? "font-medium text-red-600" : "text-amber-600"
            }>
            {formatCountdown(p.endDate)}
          </span>
        );
      }
    },
    {
      accessorKey: "affected",
      header: "Products",
      cell: ({ row }) => {
        const affected = getAffectedProducts(row.original);
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 text-xs">
                {affected.length} product(s)
              </Button>
            </PopoverTrigger>
            <PopoverContent className="max-h-48 w-64 overflow-y-auto" align="start">
              <div className="space-y-1">
                <p className="text-muted-foreground mb-2 text-xs font-semibold">
                  Affected products
                </p>
                {affected.length === 0 ? (
                  <p className="text-muted-foreground text-sm">None</p>
                ) : (
                  affected.map((prod) => (
                    <div key={prod.id} className="text-sm">
                      {prod.name} — ₹{prod.sellingPrice}
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
        );
      }
    },
    {
      accessorKey: "enabled",
      header: "Active",
      cell: ({ row }) => (
        <Switch
          checked={row.original.enabled}
          onCheckedChange={(checked) => {
            updatePromotion(row.original.id, { enabled: checked });
            toast.success(checked ? "Promotion enabled" : "Promotion disabled");
          }}
        />
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/promotions/${row.original.id}/edit`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedPromo(row.original);
              setDeleteOpen(true);
            }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="crm-h1">Offers & Promotions</h1>
          <p className="crm-caption mt-1">Manage discounts for products and categories</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/promotions/add">
            <Plus className="h-4 w-4" />
            Add Promotion
          </Link>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={promotions}
        searchConfig={{ searchColumn: "name", placeholder: "Search promotions..." }}
        pageSize={10}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => {
          if (selectedPromo) {
            deletePromotion(selectedPromo.id);
            toast.success("Promotion deleted");
            setDeleteOpen(false);
            setSelectedPromo(null);
          }
        }}
        title="Delete Promotion"
        itemName={selectedPromo?.name}
      />
    </div>
  );
}
