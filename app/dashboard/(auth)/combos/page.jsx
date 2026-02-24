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

export default function ComboOffersPage() {
  const comboOffers = useGroceryStore((s) => s.comboOffers) ?? [];
  const products = useGroceryStore((s) => s.products);
  const updateComboOffer = useGroceryStore((s) => s.updateComboOffer);
  const deleteComboOffer = useGroceryStore((s) => s.deleteComboOffer);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const getProduct = (id) => products.find((p) => p.id === id);

  const columns = [
    { accessorKey: "name", header: "Name" },
    {
      id: "offer",
      header: "Offer",
      cell: ({ row }) => {
        const o = row.original;
        const trigger = getProduct(o.triggerProductId);
        const free = getProduct(o.freeProductId);
        return (
          <span className="text-sm">
            Buy {o.triggerQuantity} {trigger?.name ?? o.triggerProductId} → Get {o.freeQuantity}{" "}
            {free?.name ?? o.freeProductId} FREE
          </span>
        );
      }
    },
    {
      accessorKey: "enabled",
      header: "Active",
      cell: ({ row }) => (
        <Switch
          checked={row.original.enabled}
          onCheckedChange={(v) => {
            updateComboOffer(row.original.id, { enabled: v });
            toast.success(v ? "Enabled" : "Disabled");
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
            <Link href={`/dashboard/combos/${row.original.id}/edit`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => { setSelected(row.original); setDeleteOpen(true); }}>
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
          <h1 className="crm-h1">Combo Offers</h1>
          <p className="crm-caption mt-1">Buy X Get Y Free — BOGO, Buy 2 Get 1 Free, etc.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/combos/add">
            <Plus className="h-4 w-4" />
            Add Combo
          </Link>
        </Button>
      </div>
      <DataTable columns={columns} data={comboOffers} searchConfig={{ searchColumn: "name", placeholder: "Search..." }} pageSize={10} />
      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={() => { if (selected) { deleteComboOffer(selected.id); toast.success("Deleted"); setDeleteOpen(false); setSelected(null); } }} title="Delete Combo" itemName={selected?.name} />
    </div>
  );
}
