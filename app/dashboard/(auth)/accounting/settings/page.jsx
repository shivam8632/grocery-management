"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useAccountingStore } from "@/store/accounting-store";
import { toast } from "sonner";

export default function AccountingSettingsPage() {
  const accountingSettings = useAccountingStore((s) => s.accountingSettings);
  const updateAccountingSettings = useAccountingStore((s) => s.updateAccountingSettings);

  const [method, setMethod] = useState(accountingSettings?.inventoryValuationMethod ?? "average");
  const [cash, setCash] = useState(String(accountingSettings?.openingBalanceCash ?? 0));
  const [bank, setBank] = useState(String(accountingSettings?.openingBalanceBank ?? 0));

  const handleSave = () => {
    updateAccountingSettings({
      inventoryValuationMethod: method,
      openingBalanceCash: Number(cash) || 0,
      openingBalanceBank: Number(bank) || 0
    });
    toast.success("Settings saved");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/accounting">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="crm-h1">Accounting Settings</h1>
          <p className="crm-caption mt-1">Inventory valuation and opening balances</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Valuation Method</CardTitle>
          <p className="text-muted-foreground text-sm">
            Affects COGS calculation. FIFO uses purchase order; Average uses weighted average cost.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Method</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="mt-1 w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="average">Average Cost</SelectItem>
                <SelectItem value="fifo">FIFO (First In First Out)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="bg-muted/30 rounded-lg border p-4 text-sm">
            <p className="font-medium">FIFO</p>
            <p className="text-muted-foreground mt-1">
              Cost of oldest stock is used first when selling. Better matches physical flow.
            </p>
            <p className="mt-3 font-medium">Average Cost</p>
            <p className="text-muted-foreground mt-1">
              Weighted average of all purchase costs. Simpler, stable during price changes.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opening Balances (Optional)</CardTitle>
          <p className="text-muted-foreground text-sm">
            Set initial cash and bank for new businesses
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Opening Cash (₹)</Label>
            <Input
              type="number"
              min={0}
              value={cash}
              onChange={(e) => setCash(e.target.value)}
              className="mt-1 w-[200px]"
            />
          </div>
          <div>
            <Label>Opening Bank (₹)</Label>
            <Input
              type="number"
              min={0}
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="mt-1 w-[200px]"
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave}>Save Settings</Button>
    </div>
  );
}
