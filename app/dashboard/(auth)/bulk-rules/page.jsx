"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { CATEGORY_LABELS } from "@/lib/promotions";
import { toast } from "sonner";

export default function BulkRulesPage() {
  const rules = useGroceryStore((s) => s.bulkDiscountRules) ?? [];
  const products = useGroceryStore((s) => s.products);
  const updateBulkRule = useGroceryStore((s) => s.updateBulkRule);
  const deleteBulkRule = useGroceryStore((s) => s.deleteBulkRule);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const columns = [
    { accessorKey: "name", header: "Name" },
    {
      id: "scope",
      header: "Applies to",
      cell: ({ row }) => {
        const r = row.original;
        if (r.productId) {
          const p = products.find((x) => x.id === r.productId);
          return p ? p.name : r.productId;
        }
        return CATEGORY_LABELS[r.category] || r.category || "-";
      }
    },
    { accessorKey: "minQuantity", header: "Min Qty" },
    {
      id: "discount",
      header: "Discount",
      cell: ({ row }) => {
        const r = row.original;
        return r.discountType === "percentage" ? `${r.discountValue}%` : `₹${r.discountValue}`;
      }
    },
    {
      accessorKey: "enabled",
      header: "Active",
      cell: ({ row }) => (
        <Switch checked={row.original.enabled} onCheckedChange={(v) => { updateBulkRule(row.original.id, { enabled: v }); toast.success(v ? "Enabled" : "Disabled"); }} />
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild><Link href={`/dashboard/bulk-rules/${row.original.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" size="icon" onClick={() => { setSelected(row.original); setDeleteOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="crm-h1">Bulk Discount Rules</h1><p className="crm-caption mt-1">Buy N+ get discount (e.g. Buy 5+ → 10% OFF)</p></div>
        <Button asChild><Link href="/dashboard/bulk-rules/add"><Plus className="h-4 w-4" /> Add Rule</Link></Button>
      </div>
      <DataTable columns={columns} data={rules} searchConfig={{ searchColumn: "name", placeholder: "Search..." }} pageSize={10} />
      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={() => { if (selected) { deleteBulkRule(selected.id); toast.success("Deleted"); setDeleteOpen(false); setSelected(null); } }} title="Delete Rule" itemName={selected?.name} />
    </div>
  );
}
