"use client";

import Link from "next/link";
import { AlertTriangle, Package, Calendar } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGroceryStore } from "@/store/grocery-store";

export default function StockAlertsPage() {
  const getLowStockProducts = useGroceryStore((s) => s.getLowStockProducts);
  const getExpiringProducts = useGroceryStore((s) => s.getExpiringProducts);
  const products = useGroceryStore((s) => s.products);

  const lowStock = getLowStockProducts();
  const outOfStock = products.filter((p) => p.stockQuantity <= 0);
  const expiring = getExpiringProducts(14);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="crm-h1">Stock Alerts</h1>
        <p className="crm-caption mt-1">Low stock, out of stock, and expiry alerts</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="text-destructive h-5 w-5" />
              Out of Stock ({outOfStock.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {outOfStock.length === 0 ? (
              <p className="text-muted-foreground text-sm">No out-of-stock items</p>
            ) : (
              <div className="space-y-2">
                {outOfStock.map((p) => (
                  <Link key={p.id} href={`/dashboard/products/${p.id}/edit`}>
                    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-2 hover:bg-[var(--muted)]/50">
                      <ProductImage src={p.imageUrl} alt={p.name} size="sm" />
                      <span className="text-sm font-medium">{p.name}</span>
                      <Badge variant="destructive">0 left</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="h-5 w-5 text-amber-500" />
              Low Stock ({lowStock.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStock.length === 0 ? (
              <p className="text-muted-foreground text-sm">No low stock items</p>
            ) : (
              <div className="space-y-2">
                {lowStock.map((p) => (
                  <Link key={p.id} href={`/dashboard/products/${p.id}/edit`}>
                    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-2 hover:bg-[var(--muted)]/50">
                      <ProductImage src={p.imageUrl} alt={p.name} size="sm" />
                      <span className="text-sm font-medium">{p.name}</span>
                      <Badge variant="secondary">
                        {p.stockQuantity}/{p.lowStockThreshold}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-[var(--border)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-amber-500" />
              Expiring Soon ({expiring.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expiring.length === 0 ? (
              <p className="text-muted-foreground text-sm">No items expiring in 14 days</p>
            ) : (
              <div className="space-y-2">
                {expiring.map((p) => (
                  <Link key={p.id} href={`/dashboard/products/${p.id}/edit`}>
                    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-2 hover:bg-[var(--muted)]/50">
                      <ProductImage src={p.imageUrl} alt={p.name} size="sm" />
                      <span className="text-sm font-medium">{p.name}</span>
                      <span className="text-muted-foreground text-xs">{p.expiryDate}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        <Button asChild>
          <Link href="/dashboard/products/add">Add Product</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard/purchases">Record Purchase</Link>
        </Button>
      </div>
    </div>
  );
}
