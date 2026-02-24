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
import { toast } from "sonner";

const schema = z.object({
  code: z.string().min(1),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().min(0),
  minCartValue: z.coerce.number().min(0),
  expiryDate: z.string().optional(),
  usageLimit: z.coerce.number().min(1),
  enabled: z.boolean()
});

export default function EditCouponPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const coupons = useGroceryStore((s) => s.coupons) ?? [];
  const updateCoupon = useGroceryStore((s) => s.updateCoupon);
  const [submitting, setSubmitting] = useState(false);

  const coupon = coupons.find((c) => c.id === id);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { code: "", discountType: "percentage", discountValue: 10, minCartValue: 0, expiryDate: "", usageLimit: 100, enabled: true }
  });

  useEffect(() => {
    if (coupon) form.reset({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minCartValue: coupon.minCartValue,
      expiryDate: coupon.expiryDate || "",
      usageLimit: coupon.usageLimit,
      enabled: coupon.enabled
    });
  }, [coupon, form]);

  const onSubmit = (data) => {
    if (!id) return;
    setSubmitting(true);
    updateCoupon(id, {
      code: data.code.toUpperCase(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      minCartValue: data.minCartValue,
      expiryDate: data.expiryDate || undefined,
      usageLimit: data.usageLimit,
      enabled: data.enabled
    });
    toast.success("Updated");
    router.push("/dashboard/coupons");
    setSubmitting(false);
  };

  if (!coupon && id) return <div><p>Not found</p><Button asChild variant="outline"><Link href="/dashboard/coupons">Back</Link></Button></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/coupons"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Edit Coupon</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Coupon Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="code" render={({ field }) => (
                <FormItem><FormLabel>Code</FormLabel><FormControl><Input className="font-mono uppercase" {...field} /></FormControl></FormItem>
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
              <FormField control={form.control} name="minCartValue" render={({ field }) => (
                <FormItem><FormLabel>Min Cart (₹)</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="expiryDate" render={({ field }) => (
                <FormItem><FormLabel>Expiry (opt)</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="usageLimit" render={({ field }) => (
                <FormItem><FormLabel>Usage Limit</FormLabel><FormControl><Input type="number" min={1} {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="enabled" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <FormLabel>Enable</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
              )} />
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Update</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/coupons">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
