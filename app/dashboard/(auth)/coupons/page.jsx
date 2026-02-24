"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

export default function CouponsPage() {
  const coupons = useGroceryStore((s) => s.coupons) ?? [];
  const updateCoupon = useGroceryStore((s) => s.updateCoupon);
  const deleteCoupon = useGroceryStore((s) => s.deleteCoupon);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const columns = [
    { accessorKey: "code", header: "Code", cell: ({ row }) => <span className="font-mono font-bold">{row.original.code}</span> },
    {
      id: "discount",
      header: "Discount",
      cell: ({ row }) => {
        const r = row.original;
        return r.discountType === "percentage" ? `${r.discountValue}%` : `₹${r.discountValue}`;
      }
    },
    { accessorKey: "minCartValue", header: "Min Cart (₹)" },
    { accessorKey: "usageLimit", header: "Limit" },
    {
      accessorKey: "usedCount",
      header: "Used",
      cell: ({ row }) => (
        <span className={row.original.usedCount >= row.original.usageLimit ? "text-red-600" : ""}>
          {row.original.usedCount}/{row.original.usageLimit}
        </span>
      )
    },
    { accessorKey: "expiryDate", header: "Expires" },
    {
      accessorKey: "enabled",
      header: "Active",
      cell: ({ row }) => (
        <Switch checked={row.original.enabled} onCheckedChange={(v) => { updateCoupon(row.original.id, { enabled: v }); toast.success(v ? "Enabled" : "Disabled"); }} />
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild><Link href={`/dashboard/coupons/${row.original.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" size="icon" onClick={() => { setSelected(row.original); setDeleteOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="crm-h1">Coupons</h1><p className="crm-caption mt-1">Create discount codes for customers</p></div>
        <Button asChild><Link href="/dashboard/coupons/add"><Plus className="h-4 w-4" /> Add Coupon</Link></Button>
      </div>
      <DataTable columns={columns} data={coupons} searchConfig={{ searchColumn: "code", placeholder: "Search codes..." }} pageSize={10} />
      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={() => { if (selected) { deleteCoupon(selected.id); toast.success("Deleted"); setDeleteOpen(false); setSelected(null); } }} title="Delete Coupon" itemName={selected?.code} />
    </div>
  );
}
