"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  ShoppingCart,
  Receipt
} from "lucide-react";
import Link from "next/link";
import { useGroceryStore } from "@/store/grocery-store";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { formatDistanceToNow } from "date-fns";

const KPI_COLORS = {
  primary: "bg-[var(--primary)]/10 text-[var(--primary)]",
  success: "bg-[#16A34A]/10 text-[#16A34A]",
  warning: "bg-[#F59E0B]/10 text-[#F59E0B]",
  secondary: "bg-[var(--secondary)]/10 text-[var(--secondary)]"
};

const CHART_COLORS = {
  primary: "var(--primary)",
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
  secondary: "var(--secondary)"
};

export function GroceryDashboard() {
  const products = useGroceryStore((s) => s.products);
  const getLowStockProducts = useGroceryStore((s) => s.getLowStockProducts);
  const getTodaySales = useGroceryStore((s) => s.getTodaySales);
  const getTotalRevenue = useGroceryStore((s) => s.getTotalRevenue);
  const getInventoryValue = useGroceryStore((s) => s.getInventoryValue);
  const getMonthlyRevenue = useGroceryStore((s) => s.getMonthlyRevenue);
  const getTopSellingProducts = useGroceryStore((s) => s.getTopSellingProducts);

  const lowStockCount = getLowStockProducts().length;
  const outOfStockCount = products.filter((p) => p.stockQuantity <= 0).length;
  const todaySales = getTodaySales();
  const todayRevenue = todaySales.reduce((s, sale) => s + sale.total, 0);
  const totalRevenue = getTotalRevenue();
  const inventoryValue = getInventoryValue();
  const revenueByMonth = getMonthlyRevenue(6);
  const topProducts = getTopSellingProducts(5);

  const prevMonthRevenue =
    revenueByMonth.length >= 2 ? revenueByMonth[revenueByMonth.length - 2]?.revenue || 0 : 0;
  const currMonthRevenue =
    revenueByMonth.length >= 1 ? revenueByMonth[revenueByMonth.length - 1]?.revenue || 0 : 0;
  const revenueTrend =
    prevMonthRevenue > 0 ? ((currMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100 : 0;

  const recentTransactions = [...todaySales]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const kpiCards = [
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: IndianRupee,
      href: "/dashboard/reports",
      color: KPI_COLORS.primary,
      trend: revenueTrend,
      trendLabel: "vs last month"
    },
    {
      title: "Today's Sales",
      value: `₹${todayRevenue.toLocaleString()}`,
      icon: Receipt,
      href: "/dashboard/pos",
      color: KPI_COLORS.success
    },
    {
      title: "Total Products",
      value: products.length,
      icon: Package,
      href: "/dashboard/products",
      color: KPI_COLORS.secondary
    },
    {
      title: "Low Stock Items",
      value: lowStockCount,
      icon: AlertTriangle,
      href: "/dashboard/stock-alerts",
      color: lowStockCount > 0 ? KPI_COLORS.warning : KPI_COLORS.success
    },
    {
      title: "Out of Stock",
      value: outOfStockCount,
      icon: AlertTriangle,
      href: "/dashboard/stock-alerts",
      color: outOfStockCount > 0 ? KPI_COLORS.primary : KPI_COLORS.success
    },
    {
      title: "Inventory Value",
      value: `₹${inventoryValue.toLocaleString()}`,
      icon: Package,
      href: "/dashboard/products",
      color: KPI_COLORS.secondary
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="crm-h1">Dashboard</h1>
        <p className="crm-caption mt-1">Overview of your grocery store metrics and key insights</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="crm-stat-card h-full cursor-pointer border border-[var(--border)]">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${stat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {stat.trend != null && (
                      <span
                        className={`flex items-center gap-0.5 text-xs font-medium ${
                          stat.trend >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}>
                        {stat.trend >= 0 ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        {Math.abs(stat.trend).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[var(--text-muted)]">
                    {stat.title}
                  </p>
                  {stat.trendLabel && (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">{stat.trendLabel}</p>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="crm-card border border-[var(--border)]">
          <CardHeader className="pb-2">
            <CardTitle className="crm-h2 flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-[var(--primary)]" />
              Revenue Trend (6 months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByMonth}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--text-muted)" }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                    tickFormatter={(v) => `₹${v / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      boxShadow: "var(--shadow-md)"
                    }}
                    formatter={(v) => [`₹${Number(v).toLocaleString()}`, "Revenue"]}
                    labelFormatter={(l) => `Month: ${l}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke={CHART_COLORS.primary}
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="crm-card border border-[var(--border)]">
          <CardHeader className="pb-2">
            <CardTitle className="crm-h2 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[var(--primary)]" />
              Top Selling Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">No sales data yet</p>
            ) : (
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topProducts.map((p) => ({
                      name:
                        p.productName.length > 12
                          ? p.productName.slice(0, 12) + "…"
                          : p.productName,
                      quantity: p.quantity,
                      revenue: p.revenue
                    }))}
                    layout="vertical"
                    margin={{ left: 20, right: 20 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      horizontal={false}
                    />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={80}
                      tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px"
                      }}
                      formatter={(v, name) => [
                        name === "quantity" ? v : `₹${Number(v).toLocaleString()}`,
                        name === "quantity" ? "Sold" : "Revenue"
                      ]}
                    />
                    <Bar dataKey="quantity" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="crm-card border border-[var(--border)]">
          <CardHeader className="pb-2">
            <CardTitle className="crm-h2 flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[var(--primary)]" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "POS / New Sale", href: "/dashboard/pos" },
                { label: "Add Product", href: "/dashboard/products/add" },
                { label: "Add Supplier", href: "/dashboard/suppliers/add" },
                { label: "Record Purchase", href: "/dashboard/purchases" },
                { label: "Stock Alerts", href: "/dashboard/stock-alerts" },
                { label: "Sales Reports", href: "/dashboard/reports" }
              ].map(({ label, href }) => (
                <Link key={label} href={href}>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-all hover:border-[var(--primary)] hover:bg-[var(--accent)] hover:text-[var(--primary)]">
                    {label}
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="crm-card border border-[var(--border)]">
          <CardHeader className="pb-2">
            <CardTitle className="crm-h2 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-[var(--primary)]" />
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                No transactions today
              </p>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((sale) => (
                  <Link key={sale.id} href={`/dashboard/sales?invoice=${sale.id}`}>
                    <div className="flex items-start justify-between rounded-lg border border-[var(--border)] p-3 transition-colors hover:bg-[var(--muted)]/50">
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          Sale #{sale.id.slice(-6).toUpperCase()}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {formatDistanceToNow(new Date(sale.createdAt), { addSuffix: true })} ·{" "}
                          {sale.paymentMethod}
                        </p>
                      </div>
                      <span className="font-semibold text-[var(--primary)]">
                        ₹{sale.total.toLocaleString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
