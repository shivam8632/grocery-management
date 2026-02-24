"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, UserCircle } from "lucide-react";

const ROLES = [
  {
    id: "admin",
    name: "Admin (Owner)",
    description: "Full access: inventory, POS, suppliers, purchases, reports, users",
    icon: Shield
  },
  {
    id: "cashier",
    name: "Cashier",
    description: "POS, view products and sales. Limited admin access.",
    icon: UserCircle
  }
];

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Roles</h1>
        <p className="crm-caption mt-1">Grocery management system roles</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <Card key={role.id} className="border border-[var(--border)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-[var(--primary)]" />
                  {role.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{role.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
