"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

export default function SuppliersPage() {
  const suppliers = useGroceryStore((s) => s.suppliers);
  const deleteSupplier = useGroceryStore((s) => s.deleteSupplier);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const columns = [
    { accessorKey: "name", header: "Supplier" },
    { accessorKey: "contactPerson", header: "Contact" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "email", header: "Email" },
    {
      accessorKey: "outstandingBalance",
      header: "Outstanding",
      cell: ({ row }) => (
        <span className={row.original.outstandingBalance > 0 ? "text-amber-500" : ""}>
          ₹{row.original.outstandingBalance.toLocaleString()}
        </span>
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/suppliers/${row.original.id}/edit`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedSupplier(row.original);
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
          <h1 className="crm-h1">Suppliers</h1>
          <p className="crm-caption mt-1">Manage your supplier contacts</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/suppliers/add">
            <Plus className="h-4 w-4" />
            Add Supplier
          </Link>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={suppliers}
        searchConfig={{ searchColumn: "name", placeholder: "Search suppliers..." }}
        pageSize={10}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => {
          if (selectedSupplier) {
            deleteSupplier(selectedSupplier.id);
            toast.success("Supplier deleted");
            setDeleteOpen(false);
            setSelectedSupplier(null);
          }
        }}
        title="Delete Supplier"
        itemName={selectedSupplier?.name}
      />
    </div>
  );
}
