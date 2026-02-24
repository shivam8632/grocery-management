"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1),
  productIds: z.array(z.string()).min(2, "Select at least 2 products"),
  bundlePrice: z.coerce.number().min(0),
  enabled: z.boolean()
});

export default function AddBundlePage() {
  const router = useRouter();
  const products = useGroceryStore((s) => s.products);
  const addBundleDeal = useGroceryStore((s) => s.addBundleDeal);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", productIds: [], bundlePrice: 0, enabled: true }
  });

  const selectedIds = form.watch("productIds");

  const onSubmit = (data) => {
    if (data.productIds.length < 2) {
      form.setError("productIds", { message: "Select at least 2 products" });
      return;
    }
    setSubmitting(true);
    addBundleDeal({
      name: data.name,
      productIds: data.productIds,
      bundlePrice: data.bundlePrice,
      enabled: data.enabled
    });
    toast.success("Bundle created");
    router.push("/dashboard/bundles");
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/bundles"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Add Bundle Deal</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Bundle Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="e.g. Snack Combo Pack" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField
                control={form.control}
                name="productIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Products (select 2+)</FormLabel>
                    <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded border p-3">
                      {products.map((p) => (
                        <label key={p.id} className="flex items-center gap-2">
                          <Checkbox
                            checked={field.value.includes(p.id)}
                            onCheckedChange={(checked) => {
                              const next = checked
                                ? [...field.value, p.id]
                                : field.value.filter((id) => id !== p.id);
                              field.onChange(next);
                            }}
                          />
                          <span className="text-sm">{p.name} — ₹{p.sellingPrice}</span>
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="bundlePrice" render={({ field }) => (
                <FormItem><FormLabel>Bundle Price (₹)</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="enabled" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <FormLabel>Enable</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
              )} />
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Create</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/bundles">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
