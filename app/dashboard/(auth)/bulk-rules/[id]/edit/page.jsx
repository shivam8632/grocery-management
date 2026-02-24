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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { CATEGORY_LABELS } from "@/lib/promotions";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1),
  scopeType: z.enum(["product", "category"]),
  productId: z.string().optional(),
  category: z.string().optional(),
  minQuantity: z.coerce.number().min(1),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().min(0),
  enabled: z.boolean()
});

const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([id, label]) => ({ id, label }));

export default function EditBulkRulePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const products = useGroceryStore((s) => s.products);
  const rules = useGroceryStore((s) => s.bulkDiscountRules) ?? [];
  const updateBulkRule = useGroceryStore((s) => s.updateBulkRule);
  const [submitting, setSubmitting] = useState(false);

  const rule = rules.find((r) => r.id === id);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", scopeType: "product", productId: "", category: "", minQuantity: 5, discountType: "percentage", discountValue: 10, enabled: true }
  });

  const scopeType = form.watch("scopeType");

  useEffect(() => {
    if (rule) form.reset({
      name: rule.name,
      scopeType: rule.productId ? "product" : "category",
      productId: rule.productId || "",
      category: rule.category || "",
      minQuantity: rule.minQuantity,
      discountType: rule.discountType,
      discountValue: rule.discountValue,
      enabled: rule.enabled
    });
  }, [rule, form]);

  const onSubmit = (data) => {
    if (!id) return;
    if (data.scopeType === "product" && !data.productId) { form.setError("productId", { message: "Required" }); return; }
    if (data.scopeType === "category" && !data.category) { form.setError("category", { message: "Required" }); return; }
    setSubmitting(true);
    updateBulkRule(id, {
      name: data.name,
      productId: data.scopeType === "product" ? data.productId : undefined,
      category: data.scopeType === "category" ? data.category : undefined,
      minQuantity: data.minQuantity,
      discountType: data.discountType,
      discountValue: data.discountValue,
      enabled: data.enabled
    });
    toast.success("Updated");
    router.push("/dashboard/bulk-rules");
    setSubmitting(false);
  };

  if (!rule && id) return <div><p>Not found</p><Button asChild variant="outline"><Link href="/dashboard/bulk-rules">Back</Link></Button></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/bulk-rules"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Edit Bulk Rule</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Rule Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="scopeType" render={({ field }) => (
                <FormItem><FormLabel>Applies to</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="product">Product</SelectItem><SelectItem value="category">Category</SelectItem></SelectContent></Select></FormItem>
              )} />
              {scopeType === "product" && (
                <FormField control={form.control} name="productId" render={({ field }) => (
                  <FormItem><FormLabel>Product</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></FormItem>
                )} />
              )}
              {scopeType === "category" && (
                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem><FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}</SelectContent></Select></FormItem>
                )} />
              )}
              <FormField control={form.control} name="minQuantity" render={({ field }) => (
                <FormItem><FormLabel>Min Quantity</FormLabel><FormControl><Input type="number" min={1} {...field} /></FormControl></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="discountType" render={({ field }) => (
                  <FormItem><FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent><SelectItem value="percentage">%</SelectItem><SelectItem value="flat">₹</SelectItem></SelectContent></Select></FormItem>
                )} />
                <FormField control={form.control} name="discountValue" render={({ field }) => (
                  <FormItem><FormLabel>Value</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="enabled" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <FormLabel>Enable</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
              )} />
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Update</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/bulk-rules">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
