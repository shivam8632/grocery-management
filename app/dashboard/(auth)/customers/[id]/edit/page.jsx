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
import { Badge } from "@/components/ui/badge";
import { useGroceryStore } from "@/store/grocery-store";
import { Award } from "lucide-react";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().optional()
});

export default function EditCustomerPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const customers = useGroceryStore((s) => s.customers) ?? [];
  const updateCustomer = useGroceryStore((s) => s.updateCustomer);
  const [submitting, setSubmitting] = useState(false);

  const customer = customers.find((c) => c.id === id);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", email: "" }
  });

  useEffect(() => {
    if (customer) form.reset({ name: customer.name, phone: customer.phone, email: customer.email || "" });
  }, [customer, form]);

  const onSubmit = (data) => {
    if (!id) return;
    setSubmitting(true);
    updateCustomer(id, { name: data.name, phone: data.phone, email: data.email || undefined });
    toast.success("Updated");
    router.push("/dashboard/customers");
    setSubmitting(false);
  };

  if (!customer && id) return <div><p>Not found</p><Button asChild variant="outline"><Link href="/dashboard/customers">Back</Link></Button></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/customers"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="crm-h1">Edit Customer</h1>
          <Badge variant="secondary" className="mt-1 gap-1"><Award className="h-3 w-3" /> {customer?.loyaltyPoints} points</Badge>
        </div>
      </div>
      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email (opt)</FormLabel><FormControl><Input type="email" {...field} /></FormControl></FormItem>
              )} />
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Update</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/customers">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
