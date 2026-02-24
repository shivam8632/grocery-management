"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Badge } from "@/components/ui/badge";
import { useGroceryStore } from "@/store/grocery-store";
import { useGroceryAuth } from "@/contexts/grocery-auth-provider";
import { toast } from "sonner";

export default function Users() {
  const { user: currentUser } = useGroceryAuth();
  const users = useGroceryStore((s) => s.users);
  const deleteUser = useGroceryStore((s) => s.deleteUser);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState("");

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { accessorKey: "name", header: "Name", cell: ({ row }) => row.original.name },
    { accessorKey: "email", header: "Email", cell: ({ row }) => row.original.email },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => (
        <Badge variant="secondary" className="capitalize">
          {row.original.role}
        </Badge>
      )
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const u = row.original;
        const isCurrentUser = currentUser?.id === u.id;
        return (
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/dashboard/users/${u.id}/edit`}>
                <Pencil className="h-4 w-4" />
              </Link>
            </Button>
            {!isCurrentUser && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedUser(u);
                  setDeleteOpen(true);
                }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      }
    }
  ];

  const confirmDelete = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
      toast.success("User deleted");
      setDeleteOpen(false);
      setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-muted-foreground">Manage admin and cashier accounts</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/users/add">
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Link>
        </Button>
      </div>
      <Input
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />
      <DataTable columns={columns} data={filteredUsers} pageSize={10} />
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
        title="Delete User"
        description={selectedUser ? `Are you sure you want to delete ${selectedUser.name}?` : ""}
      />
    </div>
  );
}
