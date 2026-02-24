"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormInputController } from "@/components/form";
import { Form } from "@/components/ui/form";
import { showErrorToast } from "@/lib/toast";
import { loginSchema } from "@/lib/validations";
import { useGroceryAuth } from "@/contexts/grocery-auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useGroceryAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      username: "",
      password: ""
    }
  });

  const username = form.watch("username");
  const password = form.watch("password");
  const canSubmit =
    username?.trim() &&
    password?.trim() &&
    !form.formState.errors.username &&
    !form.formState.errors.password;

  const onSubmit = (data) => {
    setIsSubmitting(true);
    const success = login(data.username.trim(), data.password);
    setIsSubmitting(false);

    if (success) {
      router.push("/dashboard");
    } else {
      showErrorToast("Invalid email or password. Try admin@grocery.com / admin123", "Login Failed");
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 items-center justify-center bg-[#16A34A]/10 p-12 lg:flex">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="bg-primary text-primary-foreground flex h-24 w-24 items-center justify-center rounded-2xl">
            <ShoppingCart className="h-14 w-14" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Grocery Management System</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Manage inventory, sales & suppliers
            </p>
          </div>
        </div>
      </div>

      <div className="bg-background flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16A34A] text-white">
              <ShoppingCart className="h-8 w-8" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight">Grocery Management</h1>
              <p className="text-muted-foreground mt-1 text-sm">Sign in to your account</p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4">
                <FormInputController
                  name="username"
                  form={form}
                  label="Email"
                  type="email"
                  placeholder="admin@grocery.com"
                  required
                />
                <FormInputController
                  name="password"
                  form={form}
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting || !canSubmit}>
                {isSubmitting ? "Signing in…" : "Sign in"}
              </Button>

              <p className="text-muted-foreground text-center text-sm">
                Demo: admin@grocery.com / admin123
              </p>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
