"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Badge } from "@/components/ui/badge";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

export default function CustomersPage() {
  const customers = useGroceryStore((s) => s.customers) ?? [];
  const deleteCustomer = useGroceryStore((s) => s.deleteCustomer);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const columns = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "email", header: "Email" },
    {
      accessorKey: "loyaltyPoints",
      header: "Points",
      cell: ({ row }) => (
        <Badge variant="secondary" className="gap-1">
          <Award className="h-3 w-3" />
          {row.original.loyaltyPoints}
        </Badge>
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" asChild><Link href={`/dashboard/customers/${row.original.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
          <Button variant="ghost" size="icon" onClick={() => { setSelected(row.original); setDeleteOpen(true); }}><Trash2 className="h-4 w-4" /></Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="crm-h1">Customers</h1><p className="crm-caption mt-1">Manage customers & loyalty points</p></div>
        <Button asChild><Link href="/dashboard/customers/add"><Plus className="h-4 w-4" /> Add Customer</Link></Button>
      </div>
      <DataTable columns={columns} data={customers} searchConfig={{ searchColumn: "name", placeholder: "Search..." }} pageSize={10} />
      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={() => { if (selected) { deleteCustomer(selected.id); toast.success("Deleted"); setDeleteOpen(false); setSelected(null); } }} title="Delete Customer" itemName={selected?.name} />
    </div>
  );
}
