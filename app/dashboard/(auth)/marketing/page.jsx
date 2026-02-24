"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGroceryStore } from "@/store/grocery-store";
import { Tag, Award, TrendingUp, Gift, Percent } from "lucide-react";
import { toast } from "sonner";

export default function MarketingDashboardPage() {
  const sales = useGroceryStore((s) => s.sales);
  const loyaltySettings = useGroceryStore((s) => s.getLoyaltySettings());
  const updateLoyaltySettings = useGroceryStore((s) => s.updateLoyaltySettings());
  const promotions = useGroceryStore((s) => s.promotions) ?? [];
  const comboOffers = useGroceryStore((s) => s.comboOffers) ?? [];
  const coupons = useGroceryStore((s) => s.coupons) ?? [];
  const customers = useGroceryStore((s) => s.customers) ?? [];

  const stats = useMemo(() => {
    let totalRevenue = 0;
    let promoDiscounts = 0;
    let productPromoTotal = 0;
    let comboSavingsTotal = 0;
    let bundleSavingsTotal = 0;
    let bulkDiscountTotal = 0;
    let couponDiscounts = 0;
    let loyaltyRedeemed = 0;
    let discountedSalesCount = 0;
    let discountedSalesRevenue = 0;
    const customerRevenue = new Map();

    for (const sale of sales) {
      totalRevenue += sale.total;
      const pb = sale.promoBreakdown ?? {};
      const productPromo = pb.productPromo ?? 0;
      const comboSavings = pb.comboSavings ?? 0;
      const bundleSavings = pb.bundleSavings ?? 0;
      const bulkDiscount = pb.bulkDiscount ?? 0;
      productPromoTotal += productPromo;
      comboSavingsTotal += comboSavings;
      bundleSavingsTotal += bundleSavings;
      bulkDiscountTotal += bulkDiscount;
      promoDiscounts += productPromo + comboSavings + bundleSavings + bulkDiscount;
      couponDiscounts += sale.couponDiscount ?? 0;
      loyaltyRedeemed += sale.loyaltyRedeemed ?? 0;

      if (
        productPromo +
          comboSavings +
          bundleSavings +
          bulkDiscount +
          (sale.couponDiscount ?? 0) +
          (sale.loyaltyRedeemed ?? 0) >
        0
      ) {
        discountedSalesCount++;
        discountedSalesRevenue += sale.total;
      }

      if (sale.customerId) {
        const curr = customerRevenue.get(sale.customerId) || 0;
        customerRevenue.set(sale.customerId, curr + sale.total);
      }
    }

    const topCustomers = [...customerRevenue.entries()]
      .map(([id, rev]) => {
        const c = customers.find((x) => x.id === id);
        return { id, name: c?.name ?? id, revenue: rev, points: c?.loyaltyPoints ?? 0 };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      totalRevenue,
      promoDiscounts,
      productPromoTotal,
      comboSavingsTotal,
      bundleSavingsTotal,
      bulkDiscountTotal,
      couponDiscounts,
      loyaltyRedeemed,
      discountedSalesCount,
      discountedSalesRevenue,
      topCustomers
    };
  }, [sales, customers]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Marketing Dashboard</h1>
        <p className="crm-caption mt-1">Promotions, loyalty & discount analytics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Tag className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{promotions.filter((p) => p.enabled).length}</div>
            <p className="text-muted-foreground text-xs">Product & category discounts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Combo Offers</CardTitle>
            <Tag className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{comboOffers.filter((c) => c.enabled).length}</div>
            <p className="text-muted-foreground text-xs">Buy X Get Y Free</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Coupons Used</CardTitle>
            <Tag className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{stats.couponDiscounts.toFixed(0)}
            </div>
            <p className="text-muted-foreground text-xs">Total coupon savings given</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Loyalty Redeemed</CardTitle>
            <Award className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{stats.loyaltyRedeemed.toFixed(0)}
            </div>
            <p className="text-muted-foreground text-xs">Points redeemed at checkout</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Discounts Given</CardTitle>
          <p className="text-muted-foreground text-sm">Promo + Bulk + Combo + Bundle savings</p>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">
            ₹{stats.promoDiscounts.toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Promotion Performance Breakdown</CardTitle>
          <p className="text-muted-foreground text-sm">Savings by promotion type</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <Percent className="text-muted-foreground h-4 w-4" />
              <span>Product/Category Promo</span>
            </div>
            <span className="font-semibold text-green-600">
              ₹{stats.productPromoTotal.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <Gift className="text-muted-foreground h-4 w-4" />
              <span>Combo Offers</span>
            </div>
            <span className="font-semibold text-green-600">
              ₹{stats.comboSavingsTotal.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <Tag className="text-muted-foreground h-4 w-4" />
              <span>Bundle Deals</span>
            </div>
            <span className="font-semibold text-green-600">
              ₹{stats.bundleSavingsTotal.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-muted-foreground h-4 w-4" />
              <span>Bulk Discounts</span>
            </div>
            <span className="font-semibold text-green-600">
              ₹{stats.bulkDiscountTotal.toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revenue from Discounted Sales</CardTitle>
          <p className="text-muted-foreground text-sm">Sales that used at least one promotion</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted-foreground text-sm">Discounted Transactions</p>
              <p className="text-2xl font-bold">{stats.discountedSalesCount}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Revenue from Discounted Sales</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{stats.discountedSalesRevenue.toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Loyalty Settings</CardTitle>
          <p className="text-muted-foreground text-sm">
            Earn X points per ₹100 spent • 1 point = ₹Y
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div>
              <label className="text-muted-foreground text-xs">Points per ₹100</label>
              <Input
                type="number"
                min={1}
                defaultValue={loyaltySettings.pointsPer100}
                onBlur={(e) => {
                  const v = Number(e.target.value);
                  if (v >= 1) updateLoyaltySettings({ pointsPer100: v });
                  toast.success("Updated");
                }}
                className="mt-1 w-24"
              />
            </div>
            <div>
              <label className="text-muted-foreground text-xs">1 point = ₹</label>
              <Input
                type="number"
                min={0.1}
                step={0.5}
                defaultValue={loyaltySettings.redemptionValue}
                onBlur={(e) => {
                  const v = Number(e.target.value);
                  if (v > 0) updateLoyaltySettings({ redemptionValue: v });
                  toast.success("Updated");
                }}
                className="mt-1 w-24"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Customers</CardTitle>
          <p className="text-muted-foreground text-sm">By total revenue</p>
        </CardHeader>
        <CardContent>
          {stats.topCustomers.length === 0 ? (
            <p className="text-muted-foreground">No customer data yet</p>
          ) : (
            <ul className="space-y-2">
              {stats.topCustomers.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span>{c.name}</span>
                  <span className="font-medium">₹{c.revenue.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
