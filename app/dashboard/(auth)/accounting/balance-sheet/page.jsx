"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAccountingStore } from "@/store/accounting-store";
import { computeBalanceSheet } from "@/lib/financial-reports";
import { Printer, Download } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function BalanceSheetPage() {
  const ledgerEntries = useAccountingStore((s) => s.ledgerEntries);

  const bs = useMemo(() => computeBalanceSheet(ledgerEntries), [ledgerEntries]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const rows = [
      ["Balance Sheet", `As of ${format(new Date(), "dd MMM yyyy")}`],
      [],
      ["ASSETS", "Amount (₹)"],
      ["Cash in Hand", bs.assets.cash.toFixed(2)],
      ["Bank Account", bs.assets.bank.toFixed(2)],
      ["Inventory", bs.assets.inventory.toFixed(2)],
      ["Accounts Receivable", bs.assets.receivable.toFixed(2)],
      ["Total Assets", bs.assets.total.toFixed(2)],
      [],
      ["LIABILITIES", ""],
      ["Accounts Payable", bs.liabilities.payable.toFixed(2)],
      ["Supplier Dues", bs.liabilities.supplier.toFixed(2)],
      ["GST Payable", bs.liabilities.gst.toFixed(2)],
      ["Total Liabilities", bs.liabilities.total.toFixed(2)],
      [],
      ["EQUITY", ""],
      ["Owner's Equity", bs.equity.toFixed(2)],
      [],
      ["Total Liabilities + Equity", bs.totalLiabilitiesAndEquity.toFixed(2)]
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `balance-sheet-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:block">
        <div>
          <h1 className="crm-h1">Balance Sheet</h1>
          <p className="crm-caption mt-1">
            As of {format(new Date(), "dd MMMM yyyy")} • Assets = Liabilities + Equity
          </p>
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

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Current Assets</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-2 pl-4">Cash in Hand</td>
                <td className="py-2 text-right font-medium text-emerald-600">
                  ₹{bs.assets.cash.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Bank Account</td>
                <td className="py-2 text-right font-medium text-emerald-600">
                  ₹{bs.assets.bank.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Inventory Stock Value</td>
                <td className="py-2 text-right font-medium text-emerald-600">
                  ₹{bs.assets.inventory.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Accounts Receivable</td>
                <td className="py-2 text-right font-medium text-emerald-600">
                  ₹{bs.assets.receivable.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b-2 font-semibold">
                <td className="py-3 pl-4">Total Current Assets</td>
                <td className="py-3 text-right text-emerald-600">
                  ₹{bs.assets.total.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Current Liabilities</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b">
                <td className="py-2 pl-4">Accounts Payable</td>
                <td className="py-2 text-right font-medium text-amber-600">
                  ₹{bs.liabilities.payable.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">Supplier Dues</td>
                <td className="py-2 text-right font-medium text-amber-600">
                  ₹{bs.liabilities.supplier.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2 pl-4">GST Payable</td>
                <td className="py-2 text-right font-medium text-amber-600">
                  ₹{bs.liabilities.gst.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b-2 font-semibold">
                <td className="py-3 pl-4">Total Current Liabilities</td>
                <td className="py-3 text-right text-amber-600">
                  ₹{bs.liabilities.total.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Owner&apos;s Equity</CardTitle>
          <p className="text-muted-foreground text-sm">Net profit / retained earnings</p>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between text-lg font-semibold">
            <span>Total Equity</span>
            <span className={bs.equity >= 0 ? "text-emerald-600" : "text-red-600"}>
              ₹{bs.equity.toLocaleString()}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 print:border">
        <CardContent className="py-4">
          <div className="flex justify-between text-lg font-bold">
            <span>Total Liabilities + Equity</span>
            <span>₹{bs.totalLiabilitiesAndEquity.toLocaleString()}</span>
          </div>
          <p className="text-muted-foreground mt-2 text-xs">
            Balance check: Assets (₹{bs.assets.total.toLocaleString()}) should equal Liabilities +
            Equity
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
