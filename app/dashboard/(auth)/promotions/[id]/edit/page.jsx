"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { CATEGORY_LABELS } from "@/lib/promotions";
import { toast } from "sonner";

const promotionSchema = z.object({
  name: z.string().min(1, "Required"),
  type: z.enum(["product", "category"]),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().min(0),
  productId: z.string().optional(),
  category: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  enabled: z.boolean()
});

const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([id, label]) => ({ id, label }));

export default function EditPromotionPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const products = useGroceryStore((s) => s.products);
  const getPromotion = useGroceryStore((s) => s.getPromotion);
  const updatePromotion = useGroceryStore((s) => s.updatePromotion);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const promotion = id ? getPromotion(id) : null;

  const form = useForm({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      name: "",
      type: "product",
      discountType: "percentage",
      discountValue: 0,
      productId: "",
      category: "",
      startDate: "",
      endDate: "",
      enabled: true
    }
  });

  const promoType = form.watch("type");

  useEffect(() => {
    if (promotion) {
      form.reset({
        name: promotion.name,
        type: promotion.type,
        discountType: promotion.discountType,
        discountValue: promotion.discountValue,
        productId: promotion.productId || "",
        category: promotion.category || "",
        startDate: promotion.startDate || "",
        endDate: promotion.endDate || "",
        enabled: promotion.enabled
      });
    }
  }, [promotion, form]);

  const onSubmit = (data) => {
    if (!id) return;
    if (data.type === "product" && !data.productId) {
      form.setError("productId", { message: "Select a product" });
      return;
    }
    if (data.type === "category" && !data.category) {
      form.setError("category", { message: "Select a category" });
      return;
    }
    setIsSubmitting(true);
    updatePromotion(id, {
      name: data.name,
      type: data.type,
      discountType: data.discountType,
      discountValue: data.discountValue,
      productId: data.type === "product" ? data.productId : undefined,
      category: data.type === "category" ? data.category : undefined,
      startDate: data.startDate || undefined,
      endDate: data.endDate || undefined,
      enabled: data.enabled
    });
    toast.success("Promotion updated");
    router.push("/dashboard/promotions");
    setIsSubmitting(false);
  };

  if (!promotion && id) {
    return (
      <div className="space-y-6">
        <p className="text-muted-foreground">Promotion not found</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/promotions">Back to Promotions</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/promotions">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="crm-h1">Edit Promotion</h1>
          <p className="crm-caption mt-1">Update promotion details</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Promotion Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Promotion Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Summer Sale" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="product">Product-level</SelectItem>
                        <SelectItem value="category">Category-level</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {promoType === "product" && (
                <FormField
                  control={form.control}
                  name="productId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name} — ₹{p.sellingPrice}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {promoType === "category" && (
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage (%)</SelectItem>
                          <SelectItem value="flat">Flat (₹)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {form.watch("discountType") === "percentage"
                          ? "Discount %"
                          : "Discount Amount (₹)"}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date (optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date (optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="enabled"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <FormLabel>Enable promotion</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex gap-4">
                <Button type="submit" disabled={isSubmitting}>
                  Update Promotion
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/dashboard/promotions">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
