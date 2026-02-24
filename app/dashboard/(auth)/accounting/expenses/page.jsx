"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useAccountingStore } from "@/store/accounting-store";
import { format } from "date-fns";
import { toast } from "sonner";

const EXPENSE_CATEGORIES = [
  { value: "rent", label: "Rent" },
  { value: "electricity", label: "Electricity" },
  { value: "salaries", label: "Salaries" },
  { value: "misc", label: "Miscellaneous" }
];

export default function ExpensesPage() {
  const addExpense = useAccountingStore((s) => s.addExpense);
  const expenses = useAccountingStore((s) => s.getExpenses());

  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [category, setCategory] = useState("rent");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      toast.error("Enter valid amount");
      return;
    }
    addExpense({
      date,
      category,
      amount: amt,
      description:
        description || `${EXPENSE_CATEGORIES.find((c) => c.value === category)?.label ?? category}`
    });
    toast.success("Expense recorded");
    setAmount("");
    setDescription("");
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/accounting">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="crm-h1">Expenses</h1>
          <p className="crm-caption mt-1">
            Record operating expenses (Rent, Electricity, Salaries, etc.)
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Record Expense</CardTitle>
            <p className="text-muted-foreground text-sm">Creates ledger entries automatically</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Description (optional)</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly rent"
                  className="mt-1"
                />
              </div>
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                Record Expense
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense History</CardTitle>
            <p className="text-muted-foreground text-sm">
              Total: ₹{totalExpenses.toLocaleString()}
            </p>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <p className="text-muted-foreground text-sm">No expenses recorded yet</p>
            ) : (
              <div className="max-h-[400px] space-y-2 overflow-y-auto">
                {expenses
                  .slice()
                  .reverse()
                  .map((e) => (
                    <div key={e.id} className="flex justify-between rounded-lg border p-3 text-sm">
                      <div>
                        <p className="font-medium">
                          {EXPENSE_CATEGORIES.find((c) => c.value === e.category)?.label ??
                            e.category}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {format(new Date(e.date), "dd MMM yyyy")} • {e.description}
                        </p>
                      </div>
                      <span className="font-semibold text-amber-600">
                        ₹{e.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
