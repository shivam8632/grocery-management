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
  name: z.string().min(1),
  triggerProductId: z.string().min(1),
  triggerQuantity: z.coerce.number().min(1),
  freeProductId: z.string().min(1),
  freeQuantity: z.coerce.number().min(1),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  enabled: z.boolean()
});

export default function EditComboPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const products = useGroceryStore((s) => s.products);
  const comboOffers = useGroceryStore((s) => s.comboOffers) ?? [];
  const updateComboOffer = useGroceryStore((s) => s.updateComboOffer);
  const [submitting, setSubmitting] = useState(false);

  const combo = comboOffers.find((c) => c.id === id);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", triggerProductId: "", triggerQuantity: 1, freeProductId: "", freeQuantity: 1, startDate: "", endDate: "", enabled: true }
  });

  useEffect(() => {
    if (combo) form.reset({
      name: combo.name,
      triggerProductId: combo.triggerProductId,
      triggerQuantity: combo.triggerQuantity,
      freeProductId: combo.freeProductId,
      freeQuantity: combo.freeQuantity,
      startDate: combo.startDate || "",
      endDate: combo.endDate || "",
      enabled: combo.enabled
    });
  }, [combo, form]);

  const onSubmit = (data) => {
    if (!id) return;
    setSubmitting(true);
    updateComboOffer(id, {
      name: data.name,
      triggerProductId: data.triggerProductId,
      triggerQuantity: data.triggerQuantity,
      freeProductId: data.freeProductId,
      freeQuantity: data.freeQuantity,
      startDate: data.startDate || undefined,
      endDate: data.endDate || undefined,
      enabled: data.enabled
    });
    toast.success("Updated");
    router.push("/dashboard/combos");
    setSubmitting(false);
  };

  if (!combo && id) return <div><p>Not found</p><Button asChild variant="outline"><Link href="/dashboard/combos">Back</Link></Button></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/combos"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Edit Combo</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Combo Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="triggerProductId" render={({ field }) => (
                <FormItem><FormLabel>Buy Product</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} — ₹{p.sellingPrice}</SelectItem>)}</SelectContent></Select></FormItem>
              )} />
              <FormField control={form.control} name="triggerQuantity" render={({ field }) => (
                <FormItem><FormLabel>Buy Qty</FormLabel><FormControl><Input type="number" min={1} {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="freeProductId" render={({ field }) => (
                <FormItem><FormLabel>Get Free</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></FormItem>
              )} />
              <FormField control={form.control} name="freeQuantity" render={({ field }) => (
                <FormItem><FormLabel>Free Qty</FormLabel><FormControl><Input type="number" min={1} {...field} /></FormControl></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="startDate" render={({ field }) => (
                  <FormItem><FormLabel>Start (opt)</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="endDate" render={({ field }) => (
                  <FormItem><FormLabel>End (opt)</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="enabled" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <FormLabel>Enable</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                </FormItem>
              )} />
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Update</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/combos">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
