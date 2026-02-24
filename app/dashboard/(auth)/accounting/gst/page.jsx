"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGroceryStore } from "@/store/grocery-store";
import { computeGSTSummary } from "@/lib/financial-reports";
import { Printer, Download, Receipt } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function GSTSummaryPage() {
  const sales = useGroceryStore((s) => s.sales);
  const purchases = useGroceryStore((s) => s.purchases);

  const gst = useMemo(() => computeGSTSummary(sales, purchases), [sales, purchases]);

  const handlePrint = () => window.print();
  const handleExportCSV = () => {
    const rows = [
      ["GST Summary Report", format(new Date(), "dd MMM yyyy")],
      [],
      ["GST Collected (on Sales)", "Amount (₹)"],
      ["CGST", gst.cgstCollected.toFixed(2)],
      ["SGST", gst.sgstCollected.toFixed(2)],
      ["Total GST Collected", gst.gstCollected.toFixed(2)],
      [],
      ["GST Paid (on Purchases)", ""],
      ["CGST Input", gst.cgstPaid.toFixed(2)],
      ["SGST Input", gst.sgstPaid.toFixed(2)],
      ["Total GST Paid", gst.gstPaid.toFixed(2)],
      [],
      ["Net GST Payable", gst.netGSTPayable.toFixed(2)]
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gst-summary-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 print:block">
        <div>
          <h1 className="crm-h1">GST Summary</h1>
          <p className="crm-caption mt-1">CGST + SGST • India GST (18% = 9% + 9%)</p>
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-emerald-200 bg-emerald-50/30 dark:border-emerald-900 dark:bg-emerald-950/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium">GST Collected</CardTitle>
            <p className="text-muted-foreground text-xs">On sales (outward supply)</p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">
              ₹{gst.gstCollected.toLocaleString()}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              CGST: ₹{gst.cgstCollected.toFixed(2)} • SGST: ₹{gst.sgstCollected.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50/30 dark:border-blue-900 dark:bg-blue-950/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium">GST Paid</CardTitle>
            <p className="text-muted-foreground text-xs">On purchases (input tax credit)</p>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">₹{gst.gstPaid.toLocaleString()}</p>
            <p className="text-muted-foreground mt-1 text-xs">
              CGST: ₹{gst.cgstPaid.toFixed(2)} • SGST: ₹{gst.sgstPaid.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50/30 dark:border-amber-900 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Net GST Payable</CardTitle>
            <p className="text-muted-foreground text-xs">Collected − Paid</p>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${gst.netGSTPayable >= 0 ? "text-amber-600" : "text-emerald-600"}`}>
              ₹{gst.netGSTPayable.toLocaleString()}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {gst.netGSTPayable >= 0 ? "Payable to govt" : "Credit carry forward"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            GST Split Reference
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            For 18% GST: CGST 9% + SGST 9% (intra-state). IGST 18% for inter-state.
          </p>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border p-4 text-sm">
            <p className="font-medium">Example: Sale of ₹1,000 + 18% GST</p>
            <p className="text-muted-foreground mt-1">
              Taxable value: ₹1,000 • CGST (9%): ₹90 • SGST (9%): ₹90 • Total: ₹1,180
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
