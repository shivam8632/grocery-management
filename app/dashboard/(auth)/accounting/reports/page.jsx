"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Download, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useGroceryStore } from "@/store/grocery-store";
import { useAccountingStore } from "@/store/accounting-store";
import { computeBalanceSheet, computePL, computeGSTSummary } from "@/lib/financial-reports";
import { format } from "date-fns";
import { toast } from "sonner";

const REPORT_TYPES = [
  { value: "pl", label: "Profit & Loss Statement" },
  { value: "balance-sheet", label: "Balance Sheet" },
  { value: "gst", label: "GST Summary" },
  { value: "sales", label: "Sales Report" },
  { value: "expenses", label: "Expense Report" },
  { value: "inventory", label: "Inventory Valuation" }
];

export default function FinancialReportsPage() {
  const sales = useGroceryStore((s) => s.sales);
  const purchases = useGroceryStore((s) => s.purchases);
  const products = useGroceryStore((s) => s.products);
  const getInventoryValue = useGroceryStore((s) => s.getInventoryValue);
  const ledgerEntries = useAccountingStore((s) => s.ledgerEntries);
  const expenses = useAccountingStore((s) => s.getExpenses());

  const [reportType, setReportType] = useState("pl");

  const bs = useMemo(() => computeBalanceSheet(ledgerEntries), [ledgerEntries]);
  const pl = useMemo(() => computePL(ledgerEntries), [ledgerEntries]);
  const gst = useMemo(() => computeGSTSummary(sales, purchases), [sales, purchases]);
  const inventoryValue = getInventoryValue();

  const handleExport = () => {
    let csv = "";
    let filename = "report.csv";

    if (reportType === "pl") {
      csv = [
        ["Profit & Loss", format(new Date(), "dd MMM yyyy")],
        ["Revenue", pl.revenue.toFixed(2)],
        ["COGS", pl.cogs.toFixed(2)],
        ["Gross Profit", pl.grossProfit.toFixed(2)],
        ["Operating Expenses", pl.operatingExpenses.toFixed(2)],
        ["Net Profit", pl.netProfit.toFixed(2)],
        ["Net Margin %", pl.netMargin.toFixed(2)]
      ]
        .map((r) => r.join(","))
        .join("\n");
      filename = `pl-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (reportType === "balance-sheet") {
      csv = [
        ["Balance Sheet", format(new Date(), "dd MMM yyyy")],
        ["Assets", bs.assets.total.toFixed(2)],
        ["Liabilities", bs.liabilities.total.toFixed(2)],
        ["Equity", bs.equity.toFixed(2)]
      ]
        .map((r) => r.join(","))
        .join("\n");
      filename = `balance-sheet-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (reportType === "gst") {
      csv = [
        ["GST Summary", format(new Date(), "dd MMM yyyy")],
        ["GST Collected", gst.gstCollected.toFixed(2)],
        ["GST Paid", gst.gstPaid.toFixed(2)],
        ["Net GST Payable", gst.netGSTPayable.toFixed(2)]
      ]
        .map((r) => r.join(","))
        .join("\n");
      filename = `gst-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (reportType === "sales") {
      const headers = ["Date", "Invoice", "Subtotal", "Tax", "Total", "Payment"];
      const rows = sales.map((s) => [
        format(new Date(s.createdAt), "yyyy-MM-dd"),
        s.id.slice(-8),
        s.subtotal.toFixed(2),
        s.taxAmount?.toFixed(2) ?? "0",
        s.total.toFixed(2),
        s.paymentMethod
      ]);
      csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      filename = `sales-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (reportType === "expenses") {
      const headers = ["Date", "Category", "Amount", "Description"];
      const rows = expenses.map((e) => [e.date, e.category, e.amount.toFixed(2), e.description]);
      csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
      filename = `expenses-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (reportType === "inventory") {
      const headers = ["SKU", "Name", "Category", "Cost", "Stock", "Value"];
      const rows = products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.purchasePrice,
        p.stockQuantity,
        (p.purchasePrice * p.stockQuantity).toFixed(2)
      ]);
      csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
      csv += `\n\nTotal Inventory Value,${inventoryValue.toFixed(2)}`;
      filename = `inventory-${format(new Date(), "yyyy-MM-dd")}.csv`;
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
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
          <h1 className="crm-h1">Financial Reports</h1>
          <p className="crm-caption mt-1">Export and print financial statements</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Export Report
          </CardTitle>
          <p className="text-muted-foreground text-sm">Select report type and download as CSV</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_TYPES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Button variant="outline" className="h-auto flex-col items-start p-4" asChild>
          <Link href="/dashboard/accounting/balance-sheet">
            <Printer className="mb-2 h-5 w-5" />
            <span className="font-medium">Balance Sheet</span>
            <span className="text-muted-foreground text-xs">Print-friendly view</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto flex-col items-start p-4" asChild>
          <Link href="/dashboard/accounting/pl">
            <Printer className="mb-2 h-5 w-5" />
            <span className="font-medium">Profit & Loss</span>
            <span className="text-muted-foreground text-xs">Print-friendly view</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
