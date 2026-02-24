"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGroceryStore } from "@/store/grocery-store";
import { format } from "date-fns";

const PAYMENT_LABELS = { cash: "Cash", upi: "UPI", card: "Card" };

function printInvoice(sale) {
  const printWindow = window.open("", "_blank");
  const content = `
    <!DOCTYPE html>
    <html>
    <head><title>Invoice ${sale.id}</title>
    <style>
      body{font-family:sans-serif;padding:24px;max-width:400px;margin:0 auto}
      h1{font-size:18px;margin-bottom:16px}
      table{width:100%;border-collapse:collapse;margin:16px 0}
      th,td{padding:8px;text-align:left;border-bottom:1px solid #eee}
      .right{text-align:right}
      .total{font-weight:bold;font-size:18px;margin-top:16px}
    </style>
    </head>
    <body>
      <h1>Grocery Store - Invoice</h1>
      <p>Date: ${new Date(sale.createdAt).toLocaleString()}</p>
      <p>Invoice: #${sale.id.slice(-8).toUpperCase()}</p>
      <table>
        <tr><th>Item</th><th>Qty</th><th class="right">Price</th><th class="right">Total</th></tr>
        ${sale.items.map((i) => `<tr><td>${i.productName}</td><td>${i.quantity}</td><td class="right">₹${i.unitPrice}</td><td class="right">₹${i.total.toFixed(2)}</td></tr>`).join("")}
      </table>
      <p>Subtotal: ₹${sale.subtotal.toFixed(2)}</p>
      <p>GST (${sale.taxRate}%): ₹${sale.taxAmount.toFixed(2)}</p>
      ${sale.discountAmount > 0 ? `<p>Discount: -₹${sale.discountAmount.toFixed(2)}</p>` : ""}
      <p class="total">Total: ₹${sale.total.toFixed(2)}</p>
      <p>Payment: ${PAYMENT_LABELS[sale.paymentMethod] || sale.paymentMethod}</p>
      <p style="margin-top:24px;font-size:12px;color:#666">Thank you for your purchase!</p>
    </body>
    </html>
  `;
  printWindow.document.write(content);
  printWindow.document.close();
  printWindow.print();
  printWindow.close();
}

function exportToCSV(sales) {
  const headers = ["Date", "Invoice", "Items", "Subtotal", "Tax", "Discount", "Total", "Payment"];
  const rows = sales.map((s) => [
    format(new Date(s.createdAt), "yyyy-MM-dd HH:mm"),
    s.id.slice(-8).toUpperCase(),
    s.items.map((i) => `${i.productName} x${i.quantity}`).join("; "),
    s.subtotal.toFixed(2),
    s.taxAmount.toFixed(2),
    s.discountAmount.toFixed(2),
    s.total.toFixed(2),
    PAYMENT_LABELS[s.paymentMethod] || s.paymentMethod
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sales-${format(new Date(), "yyyy-MM-dd")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SalesPage() {
  const searchParams = useSearchParams();
  const invoiceId = searchParams?.get("invoice");
  const sales = useGroceryStore((s) => s.sales);
  const getSale = useGroceryStore((s) => s.getSale);
  const [sortOrder, setSortOrder] = useState("desc");

  const sortedSales = [...sales].sort((a, b) => {
    const t1 = new Date(a.createdAt).getTime();
    const t2 = new Date(b.createdAt).getTime();
    return sortOrder === "desc" ? t2 - t1 : t1 - t2;
  });

  const columns = [
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => format(new Date(row.original.createdAt), "dd MMM yyyy HH:mm")
    },
    {
      accessorKey: "id",
      header: "Invoice",
      cell: ({ row }) => `#${row.original.id.slice(-8).toUpperCase()}`
    },
    {
      id: "items",
      header: "Items",
      cell: ({ row }) =>
        row.original.items
          .map((i) => `${i.productName} x${i.quantity}`)
          .join(", ")
          .slice(0, 50) + (row.original.items.length > 1 ? "…" : "")
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => `₹${row.original.total.toLocaleString()}`
    },
    {
      accessorKey: "paymentMethod",
      header: "Payment",
      cell: ({ row }) => PAYMENT_LABELS[row.original.paymentMethod] || row.original.paymentMethod
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <Button variant="ghost" size="sm" onClick={() => printInvoice(row.original)}>
          <Printer className="h-4 w-4" />
        </Button>
      )
    }
  ];

  const selectedSale = invoiceId ? getSale(invoiceId) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="crm-h1">Sales History</h1>
          <p className="crm-caption mt-1">View and manage sales records</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}>
            {sortOrder === "desc" ? "Oldest first" : "Newest first"}
          </Button>
          <Button variant="outline" onClick={() => exportToCSV(sales)}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button asChild>
            <Link href="/dashboard/pos">New Sale</Link>
          </Button>
        </div>
      </div>

      {selectedSale && (
        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle>Invoice #{selectedSale.id.slice(-8).toUpperCase()}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              {format(new Date(selectedSale.createdAt), "dd MMM yyyy HH:mm")} ·{" "}
              {PAYMENT_LABELS[selectedSale.paymentMethod]}
            </p>
            <div className="mt-2 space-y-1">
              {selectedSale.items.map((i) => (
                <div key={i.productId} className="flex justify-between text-sm">
                  <span>
                    {i.productName} x{i.quantity}
                  </span>
                  <span>₹{i.total.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 font-bold">Total: ₹{selectedSale.total.toFixed(2)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => printInvoice(selectedSale)}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </CardContent>
        </Card>
      )}

      <DataTable
        columns={columns}
        data={sortedSales}
        searchConfig={{ searchColumn: "id", placeholder: "Search by invoice..." }}
        pageSize={15}
      />
    </div>
  );
}
