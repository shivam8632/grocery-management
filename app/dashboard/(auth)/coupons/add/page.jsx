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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

const schema = z.object({
  code: z.string().min(1).transform((s) => s.toUpperCase()),
  discountType: z.enum(["percentage", "flat"]),
  discountValue: z.coerce.number().min(0),
  minCartValue: z.coerce.number().min(0),
  expiryDate: z.string().optional(),
  usageLimit: z.coerce.number().min(1),
  enabled: z.boolean()
});

export default function AddCouponPage() {
  const router = useRouter();
  const addCoupon = useGroceryStore((s) => s.addCoupon);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { code: "", discountType: "percentage", discountValue: 10, minCartValue: 0, expiryDate: "", usageLimit: 100, enabled: true }
  });

  const onSubmit = (data) => {
    setSubmitting(true);
    addCoupon({
      code: data.code.toUpperCase(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      minCartValue: data.minCartValue,
      expiryDate: data.expiryDate || undefined,
      usageLimit: data.usageLimit,
      enabled: data.enabled
    });
    toast.success("Coupon created");
    router.push("/dashboard/coupons");
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/coupons"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Add Coupon</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Coupon Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="code" render={({ field }) => (
                <FormItem><FormLabel>Code</FormLabel><FormControl><Input placeholder="SAVE10" className="font-mono uppercase" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="discountType" render={({ field }) => (
                  <FormItem><FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="flat">Flat ₹</SelectItem></SelectContent></Select></FormItem>
                )} />
                <FormField control={form.control} name="discountValue" render={({ field }) => (
                  <FormItem><FormLabel>{form.watch("discountType") === "percentage" ? "Discount %" : "Discount ₹"}</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="minCartValue" render={({ field }) => (
                <FormItem><FormLabel>Min Cart Value (₹)</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl></FormItem>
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
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Create</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/coupons">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
