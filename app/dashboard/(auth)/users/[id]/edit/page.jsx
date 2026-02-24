"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { FormInputController, FormSelectController } from "@/components/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGroceryStore } from "@/store/grocery-store";
import { toast } from "sonner";

const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().optional(),
  role: z.enum(["admin", "cashier"])
});

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const users = useGroceryStore((s) => s.users);
  const updateUser = useGroceryStore((s) => s.updateUser);

  const user = id ? users.find((u) => u.id === id) : null;

  const form = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "cashier"
    }
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role
      });
    }
  }, [user, form]);

  const onSubmit = (data) => {
    if (!id) return;
    const updates = { name: data.name, email: data.email, role: data.role };
    if (data.password?.trim()) updates.password = data.password;
    updateUser(id, updates);
    toast.success("User updated successfully");
    router.push("/dashboard/users");
  };

  if (!user) {
    return (
      <div className="p-4">
        <p>User not found.</p>
        <Button variant="link" onClick={() => router.push("/dashboard/users")}>
          Back to Users
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit User</h1>
        <p className="text-muted-foreground">Update user account</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>User Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <FormInputController name="name" form={form} label="Full Name" required />
                <FormInputController name="email" form={form} label="Email" type="email" required />
                <FormInputController
                  name="password"
                  form={form}
                  label="New Password (leave blank to keep)"
                  type="password"
                />
                <FormSelectController
                  name="role"
                  form={form}
                  label="Role"
                  options={[
                    { value: "admin", label: "Admin (Owner)" },
                    { value: "cashier", label: "Cashier" }
                  ]}
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">Update User</Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
