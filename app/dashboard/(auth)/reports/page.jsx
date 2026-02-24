"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Package, IndianRupee, Receipt, TrendingUp } from "lucide-react";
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
import { format } from "date-fns";
import { toast } from "sonner";

function exportSalesCSV(sales) {
  const headers = ["Date", "Invoice", "Subtotal", "Tax", "Discount", "Total", "Payment"];
  const rows = sales.map((s) => [
    format(new Date(s.createdAt), "yyyy-MM-dd HH:mm"),
    s.id.slice(-8).toUpperCase(),
    s.subtotal.toFixed(2),
    s.taxAmount.toFixed(2),
    s.discountAmount.toFixed(2),
    s.total.toFixed(2),
    s.paymentMethod
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function exportProductsCSV(products) {
  const headers = ["SKU", "Name", "Category", "Cost", "Price", "Stock", "Status"];
  const rows = products.map((p) => [
    p.sku,
    p.name,
    p.category,
    p.purchasePrice,
    p.sellingPrice,
    p.stockQuantity,
    p.stockQuantity <= 0 ? "Out" : p.stockQuantity <= p.lowStockThreshold ? "Low" : "In Stock"
  ]);
  return [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
}

export default function ReportsPage() {
  const products = useGroceryStore((s) => s.products);
  const sales = useGroceryStore((s) => s.sales);
  const getTotalRevenue = useGroceryStore((s) => s.getTotalRevenue);
  const getTodaySales = useGroceryStore((s) => s.getTodaySales);
  const getMonthlyRevenue = useGroceryStore((s) => s.getMonthlyRevenue);
  const getInventoryValue = useGroceryStore((s) => s.getInventoryValue);
  const getTopSellingProducts = useGroceryStore((s) => s.getTopSellingProducts);

  const [exportType, setExportType] = useState("sales");
  const [dateRange, setDateRange] = useState("all");

  const totalRevenue = getTotalRevenue();
  const todaySales = getTodaySales();
  const todayRevenue = todaySales.reduce((s, sale) => s + sale.total, 0);
  const inventoryValue = getInventoryValue();
  const monthlyRevenue = getMonthlyRevenue(6);
  const topProducts = getTopSellingProducts(10);

  const handleExport = () => {
    let csv = "";
    let filename = "export.csv";
    if (exportType === "sales") {
      csv = exportSalesCSV(sales);
      filename = `sales-${format(new Date(), "yyyy-MM-dd")}.csv`;
    } else if (exportType === "products") {
      csv = exportProductsCSV(products);
      filename = `products-${format(new Date(), "yyyy-MM-dd")}.csv`;
    }
    if (!csv) {
      toast.error("No data to export");
      return;
    }
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export downloaded");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Reports & Analytics</h1>
        <p className="crm-caption mt-1">Sales, revenue, and inventory reports</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="crm-stat-card border border-[var(--border)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-xl">
                <IndianRupee className="text-primary h-6 w-6" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Total Revenue</p>
                <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="crm-stat-card border border-[var(--border)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                <Receipt className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Today&apos;s Sales</p>
                <p className="text-2xl font-bold">₹{todayRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="crm-stat-card border border-[var(--border)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10">
                <Package className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Inventory Value</p>
                <p className="text-2xl font-bold">₹{inventoryValue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="crm-stat-card border border-[var(--border)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10">
                <TrendingUp className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Total Products</p>
                <p className="text-2xl font-bold">{products.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle>Monthly Revenue (6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {monthlyRevenue.map((m) => (
                <div key={m.month} className="flex justify-between text-sm">
                  <span>{m.month}</span>
                  <span className="font-medium">₹{m.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-muted-foreground text-sm">No sales data yet</p>
            ) : (
              <div className="space-y-2">
                {topProducts.map((p, i) => (
                  <div key={p.productId} className="flex justify-between text-sm">
                    <span>
                      {i + 1}. {p.productName}
                    </span>
                    <span className="font-medium">
                      {p.quantity} sold · ₹{p.revenue.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border border-[var(--border)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Export Data
          </CardTitle>
          <p className="text-muted-foreground text-sm">
            Download reports as CSV for external analysis
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <Select value={exportType} onValueChange={setExportType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sales">Sales History</SelectItem>
                <SelectItem value="products">Products / Inventory</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
