"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

export default function BundleDealsPage() {
  const bundles = useGroceryStore((s) => s.bundleDeals) ?? [];
  const products = useGroceryStore((s) => s.products);
  const updateBundleDeal = useGroceryStore((s) => s.updateBundleDeal);
  const deleteBundleDeal = useGroceryStore((s) => s.deleteBundleDeal);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const getProductNames = (ids) =>
    ids.map((id) => products.find((p) => p.id === id)?.name ?? id).join(" + ");

  const columns = [
    { accessorKey: "name", header: "Name" },
    {
      id: "products",
      header: "Bundle",
      cell: ({ row }) => (
        <span className="text-sm">{getProductNames(row.original.productIds)} → ₹{row.original.bundlePrice}</span>
      )
    },
    {
      accessorKey: "enabled",
      header: "Active",
      cell: ({ row }) => (
        <Switch checked={row.original.enabled} onCheckedChange={(v) => { updateBundleDeal(row.original.id, { enabled: v }); toast.success(v ? "Enabled" : "Disabled"); }} />
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild><Link href={`/dashboard/bundles/${row.original.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" size="icon" onClick={() => { setSelected(row.original); setDeleteOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="crm-h1">Bundle Deals</h1><p className="crm-caption mt-1">Multi-product bundles at special price (e.g. Shampoo+Conditioner ₹199)</p></div>
        <Button asChild><Link href="/dashboard/bundles/add"><Plus className="h-4 w-4" /> Add Bundle</Link></Button>
      </div>
      <DataTable columns={columns} data={bundles} searchConfig={{ searchColumn: "name", placeholder: "Search..." }} pageSize={10} />
      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={() => { if (selected) { deleteBundleDeal(selected.id); toast.success("Deleted"); setDeleteOpen(false); setSelected(null); } }} title="Delete Bundle" itemName={selected?.name} />
    </div>
  );
}
