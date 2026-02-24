"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { Badge } from "@/components/ui/badge";
import { useGroceryStore } from "@/store/grocery-store";
import { calculateDiscountedPrice } from "@/lib/promotions";
import { ProductImage } from "@/components/ui/product-image";
import { ProductQrDialog } from "@/components/product-qr-dialog";
import { toast } from "sonner";

const CATEGORY_LABELS = {
  fruits: "Fruits",
  vegetables: "Vegetables",
  dairy: "Dairy",
  beverages: "Beverages",
  snacks: "Snacks",
  bakery: "Bakery",
  frozen: "Frozen",
  household: "Household",
  personal_care: "Personal Care",
  other: "Other"
};

const stockStatusVariant = (status) => {
  if (status === "out_of_stock") return "destructive";
  if (status === "low_stock") return "warning";
  return "success";
};

const stockStatusLabel = (status) => {
  if (status === "out_of_stock") return "Out of Stock";
  if (status === "low_stock") return "Low Stock";
  return "In Stock";
};

export default function ProductsPage() {
  const products = useGroceryStore((s) => s.products);
  const getProductStockStatus = useGroceryStore((s) => s.getProductStockStatus);
  const getEffectivePromotion = useGroceryStore((s) => s.getEffectivePromotion);
  const deleteProduct = useGroceryStore((s) => s.deleteProduct);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const columns = [
    {
      id: "image",
      header: "",
      cell: ({ row }) => (
        <ProductImage src={row.original.imageUrl} alt={row.original.name} size="sm" />
      )
    },
    { accessorKey: "sku", header: "SKU" },
    { accessorKey: "name", header: "Product" },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => (
        <span className="capitalize">
          {CATEGORY_LABELS[row.original.category] || row.original.category}
        </span>
      )
    },
    {
      accessorKey: "purchasePrice",
      header: "Cost",
      cell: ({ row }) => `₹${row.original.purchasePrice.toLocaleString()}`
    },
    {
      accessorKey: "sellingPrice",
      header: "Price",
      cell: ({ row }) => {
        const p = row.original;
        const promo = getEffectivePromotion(p.id, p.category);
        const { finalPrice } = promo
          ? calculateDiscountedPrice(p.sellingPrice, promo)
          : { finalPrice: p.sellingPrice };
        const hasDiscount = promo && finalPrice < p.sellingPrice;
        return (
          <div className="flex flex-col gap-0.5">
            {hasDiscount ? (
              <>
                <span className="font-medium text-green-600">₹{finalPrice.toLocaleString()}</span>
                <span className="text-xs text-gray-500 line-through">
                  ₹{p.sellingPrice.toLocaleString()}
                </span>
              </>
            ) : (
              <span>₹{p.sellingPrice.toLocaleString()}</span>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: "badges",
      header: "Tags",
      cell: ({ row }) => {
        const p = row.original;
        const promo = getEffectivePromotion(p.id, p.category);
        const hasPromo = promo && promo.discountValue > 0;
        const isClearance = p.isClearance;
        if (!hasPromo && !isClearance) return null;
        return (
          <div className="flex flex-wrap gap-1">
            {hasPromo && <Badge className="bg-orange-500 hover:bg-orange-600">On Sale</Badge>}
            {isClearance && (
              <Badge variant="destructive" className="bg-red-600">
                Clearance
              </Badge>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: "stockQuantity",
      header: "Stock",
      cell: ({ row }) => {
        const status = getProductStockStatus(row.original);
        return (
          <Badge variant={stockStatusVariant(status)}>
            {row.original.stockQuantity} {row.original.unit || "units"}
          </Badge>
        );
      }
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = getProductStockStatus(row.original);
        return <Badge variant={stockStatusVariant(status)}>{stockStatusLabel(status)}</Badge>;
      }
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            title="Show QR Code"
            onClick={() => {
              setSelectedProduct(row.original);
              setQrOpen(true);
            }}>
            <QrCode className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/products/${row.original.id}/edit`}>
              <Pencil className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedProduct(row.original);
              setDeleteOpen(true);
            }}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="crm-h1">Products</h1>
          <p className="crm-caption mt-1">Manage your inventory and product catalog</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/products/add">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={products}
        searchConfig={{ searchColumn: "name", placeholder: "Search products..." }}
        pageSize={10}
      />

      <ProductQrDialog
        product={qrOpen ? selectedProduct : null}
        open={qrOpen}
        onOpenChange={setQrOpen}
      />
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => {
          if (selectedProduct) {
            deleteProduct(selectedProduct.id);
            toast.success("Product deleted");
            setDeleteOpen(false);
            setSelectedProduct(null);
          }
        }}
        title="Delete Product"
        itemName={selectedProduct?.name}
      />
    </div>
  );
}
