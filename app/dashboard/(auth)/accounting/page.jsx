"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  TrendingUp,
  Wallet,
  IndianRupee,
  ArrowRight,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGroceryStore } from "@/store/grocery-store";
import { useAccountingStore } from "@/store/accounting-store";
import { computeBalanceSheet } from "@/lib/financial-reports";
import { format, subMonths } from "date-fns";

export default function AccountingDashboardPage() {
  const sales = useGroceryStore((s) => s.sales);
  const products = useGroceryStore((s) => s.products);
  const getSalesByDateRange = useGroceryStore((s) => s.getSalesByDateRange);
  const ledgerEntries = useAccountingStore((s) => s.ledgerEntries);

  const bs = useMemo(() => {
    return computeBalanceSheet(ledgerEntries);
  }, [ledgerEntries]);

  const analytics = useMemo(() => {
    const thisMonth = format(new Date(), "yyyy-MM");
    const lastMonth = format(subMonths(new Date(), 1), "yyyy-MM");
    const thisStart = `${thisMonth}-01`;
    const thisEnd = new Date().toISOString().slice(0, 10);
    const lastStart = `${lastMonth}-01`;
    const lastEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0)
      .toISOString()
      .slice(0, 10);
    const thisRev = getSalesByDateRange(thisStart, thisEnd).reduce((s, x) => s + x.total, 0);
    const lastRev = getSalesByDateRange(lastStart, lastEnd).reduce((s, x) => s + x.total, 0);
    const monthlyGrowth = lastRev > 0 ? ((thisRev - lastRev) / lastRev) * 100 : 0;

    const categoryMargin = {};
    for (const sale of sales) {
      for (const item of sale.items) {
        if (item.isComboFree) continue;
        const p = products.find((x) => x.id === item.productId);
        const cat = p?.category ?? "other";
        if (!categoryMargin[cat]) categoryMargin[cat] = { revenue: 0, cogs: 0 };
        categoryMargin[cat].revenue += item.total;
        categoryMargin[cat].cogs += (p?.purchasePrice ?? 0) * item.quantity;
      }
    }
    const marginByCat = Object.entries(categoryMargin)
      .map(([cat, v]) => ({
        category: cat,
        margin: v.revenue > 0 ? ((v.revenue - v.cogs) / v.revenue) * 100 : 0
      }))
      .sort((a, b) => b.margin - a.margin);
    const highestMargin = marginByCat[0];

    const lowStock = products.filter(
      (p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold
    );
    const outOfStock = products.filter((p) => p.stockQuantity <= 0);

    return { monthlyGrowth, highestMargin, lowStock, outOfStock };
  }, [sales, products, getSalesByDateRange]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Financial Dashboard</h1>
        <p className="crm-caption mt-1">Accounting overview & key metrics</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-200 bg-emerald-50/30 dark:border-emerald-900 dark:bg-emerald-950/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20">
                <IndianRupee className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Total Assets</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  ₹{bs.assets.total.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50/30 dark:border-amber-900 dark:bg-amber-950/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20">
                <Wallet className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Total Liabilities</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                  ₹{bs.liabilities.total.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50/30 dark:border-blue-900 dark:bg-blue-950/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Owner&apos;s Equity</p>
                <p
                  className={`text-2xl font-bold ${bs.equity >= 0 ? "text-blue-700 dark:text-blue-400" : "text-red-600"}`}>
                  ₹{bs.equity.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-xl">
                <Building2 className="text-primary h-6 w-6" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Cash + Bank</p>
                <p className="text-2xl font-bold">
                  ₹{(bs.assets.cash + bs.assets.bank).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
            <p className="text-muted-foreground text-sm">Financial reports and statements</p>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link href="/dashboard/accounting/balance-sheet">
                Balance Sheet
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link href="/dashboard/accounting/pl">
                Profit & Loss Statement
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link href="/dashboard/accounting/gst">
                GST Summary
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link href="/dashboard/accounting/expenses">
                Record Expense
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link href="/dashboard/accounting/reports">
                All Financial Reports
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Analytics</CardTitle>
            <p className="text-muted-foreground text-sm">Key insights</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Monthly growth %</span>
              <span
                className={
                  analytics.monthlyGrowth >= 0
                    ? "font-medium text-emerald-600"
                    : "font-medium text-red-600"
                }>
                {analytics.monthlyGrowth >= 0 ? "+" : ""}
                {analytics.monthlyGrowth.toFixed(1)}%
              </span>
            </div>
            {analytics.highestMargin && (
              <div className="flex justify-between text-sm">
                <span>Highest margin category</span>
                <span className="font-medium">{analytics.highestMargin.category}</span>
              </div>
            )}
            {analytics.lowStock.length > 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/50 p-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>{analytics.lowStock.length} low stock item(s)</span>
              </div>
            )}
            {analytics.outOfStock.length > 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/50 p-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span>{analytics.outOfStock.length} out of stock</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Balances</CardTitle>
            <p className="text-muted-foreground text-sm">Current ledger balances</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Cash in Hand</span>
                <span className="font-medium text-emerald-600">
                  ₹{bs.assets.cash.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Bank</span>
                <span className="font-medium text-emerald-600">
                  ₹{bs.assets.bank.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Inventory</span>
                <span className="font-medium">₹{bs.assets.inventory.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Receivables</span>
                <span className="font-medium">₹{bs.assets.receivable.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span>GST Payable</span>
                <span className="font-medium text-amber-600">
                  ₹{bs.liabilities.gst.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Supplier Dues</span>
                <span className="font-medium text-amber-600">
                  ₹{bs.liabilities.supplier.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
