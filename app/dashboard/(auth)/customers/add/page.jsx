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
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().optional()
});

export default function AddCustomerPage() {
  const router = useRouter();
  const addCustomer = useGroceryStore((s) => s.addCustomer);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", email: "" }
  });

  const onSubmit = (data) => {
    setSubmitting(true);
    addCustomer({ name: data.name, phone: data.phone, email: data.email || undefined });
    toast.success("Customer added");
    router.push("/dashboard/customers");
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/dashboard/customers"><ChevronLeft className="h-4 w-4" /></Link></Button>
        <div><h1 className="crm-h1">Add Customer</h1></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Customer Details</CardTitle></CardHeader>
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
              <div className="flex gap-4"><Button type="submit" disabled={submitting}>Create</Button><Button type="button" variant="outline" asChild><Link href="/dashboard/customers">Cancel</Link></Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
