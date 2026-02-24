"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { computePL } from "@/lib/financial-reports";
import { Printer, Download } from "lucide-react";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { toast } from "sonner";

export default function ProfitLossPage() {
  const ledgerEntries = useAccountingStore((s) => s.ledgerEntries);
  const [filter, setFilter] = useState("all"); // all | month | range
  const [monthOffset, setMonthOffset] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { start, end } = useMemo(() => {
    if (filter === "month") {
      const d = subMonths(new Date(), monthOffset);
      return {
        start: format(startOfMonth(d), "yyyy-MM-dd"),
        end: format(endOfMonth(d), "yyyy-MM-dd")
      };
    }
    if (filter === "range" && startDate && endDate) {
      return { start: startDate, end: endDate };
    }
    return { start: undefined, end: undefined };
  }, [filter, monthOffset, startDate, endDate]);

  const pl = useMemo(() => computePL(ledgerEntries, start, end), [ledgerEntries, start, end]);

  const handlePrint = () => window.print();
  const handleExportCSV = () => {
    const period = start && end ? `${start} to ${end}` : "All time";
    const rows = [
      ["Profit & Loss Statement", period],
      [],
      ["Revenue", "Amount (₹)"],
      ["Sales Revenue", pl.revenue.toFixed(2)],
      ["Gross Profit", pl.grossProfit.toFixed(2)],
      [],
      ["Operating Expenses", ""],
      ["Rent", pl.breakdown.rent.toFixed(2)],
      ["Electricity", pl.breakdown.electricity.toFixed(2)],
      ["Salaries", pl.breakdown.salaries.toFixed(2)],
      ["Miscellaneous", pl.breakdown.misc.toFixed(2)],
      ["Total Operating Expenses", pl.operatingExpenses.toFixed(2)],
      [],
      ["Net Profit", pl.netProfit.toFixed(2)],
      ["Net Margin %", pl.netMargin.toFixed(2) + "%"]
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pl-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:block">
        <div>
          <h1 className="crm-h1">Profit & Loss Statement</h1>
          <p className="crm-caption mt-1">Revenue, COGS, operating expenses, net profit</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Filter</CardTitle>
          <p className="text-muted-foreground text-sm">Date range, month, or financial year</p>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div>
            <Label>Period</Label>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="month">By month</SelectItem>
                <SelectItem value="range">Date range</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {filter === "month" && (
            <div>
              <Label>Month</Label>
              <Select value={String(monthOffset)} onValueChange={(v) => setMonthOffset(Number(v))}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3, 4, 5, 6, 11].map((i) => {
                    const d = subMonths(new Date(), i);
                    return (
                      <SelectItem key={i} value={String(i)}>
                        {format(d, "MMMM yyyy")}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          )}
          {filter === "range" && (
            <>
              <div>
                <Label>From</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label>To</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
          <p className="text-muted-foreground text-sm">
            {start && end ? `${start} to ${end}` : "All time"}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between text-lg font-medium text-emerald-600">
            <span>Total Revenue</span>
            <span>₹{pl.revenue.toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Cost of Goods Sold (COGS)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between">
            <span>Purchase Cost</span>
            <span className="font-medium text-amber-600">₹{pl.cogs.toLocaleString()}</span>
          </div>
          <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
            <span>Gross Profit</span>
            <span className={pl.grossProfit >= 0 ? "text-emerald-600" : "text-red-600"}>
              ₹{pl.grossProfit.toLocaleString()}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Operating Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-2 pl-4">Rent</td>
                <td className="py-2 text-right">₹{pl.breakdown.rent.toLocaleString()}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Electricity</td>
                <td className="py-2 text-right">₹{pl.breakdown.electricity.toLocaleString()}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Salaries</td>
                <td className="py-2 text-right">₹{pl.breakdown.salaries.toLocaleString()}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Miscellaneous</td>
                <td className="py-2 text-right">₹{pl.breakdown.misc.toLocaleString()}</td>
              </tr>
              <tr className="border-b-2 font-semibold">
                <td className="py-3 pl-4">Total Operating Expenses</td>
                <td className="py-3 text-right text-amber-600">
                  ₹{pl.operatingExpenses.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="border-2 print:border">
        <CardContent className="py-6">
          <div className="flex justify-between text-xl font-bold">
            <span>Net Profit</span>
            <span className={pl.netProfit >= 0 ? "text-emerald-600" : "text-red-600"}>
              ₹{pl.netProfit.toLocaleString()}
            </span>
          </div>
          <div className="text-muted-foreground mt-2 flex justify-between text-sm">
            <span>Net Margin</span>
            <span>{pl.netMargin.toFixed(1)}%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
