"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormInputController } from "@/components/form";
import { Form } from "@/components/ui/form";
import { Loader2Icon, KeyRound } from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { resetPasswordSchema } from "@/lib/validations";
import { UserServices } from "@/services/api";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || searchParams.get("reset_token") || "";
  const email = searchParams.get("email") || "";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Do not allow opening reset-password without token; redirect to forgot-password
  useEffect(() => {
    if (!token?.trim()) {
      router.replace("/forgot-password");
    }
  }, [token, router]);

  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      password: "",
      confirmPassword: ""
    }
  });

  const onSubmit = async (data) => {
    if (!token) {
      toast.error("Invalid or missing reset link. Please request a new password reset.");
      return;
    }
    if (!email?.trim()) {
      toast.error("Invalid reset link: email is missing. Please request a new password reset.");
      return;
    }
    setIsSubmitting(true);
    try {
      await UserServices.ResetPassword({
        email: email.trim(),
        password: data.password,
        token
      });
      setSuccess(true);
      toast.success(response?.data?.message || "Your password has been reset. You can now log in.");
      form.reset();
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.password?.[0] ||
        error?.message ||
        "Failed to reset password. The link may have expired.";
      toast.error(
        error?.message ||
          error?.errors?.message ||
          error?.response?.message ||
          "Failed to reset password. The link may have expired."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-md space-y-8 px-4">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold">Password reset successfully</h2>
          <p className="text-muted-foreground text-sm">
            You can now sign in with your new password.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link href="/login">Go to login</Link>
          </Button>
        </div>
      </div>
    );
  }

  // No token: redirect is handled in useEffect; show nothing (or brief loading) to avoid flash
  if (!token?.trim()) {
    return (
      <div className="text-muted-foreground flex items-center gap-2">
        <Loader2Icon className="h-5 w-5 animate-spin" />
        Redirecting…
      </div>
    );
  }

  return (
    <div className="login-form w-full max-w-md space-y-8 px-4">
      <div className="text-center">
        <h2 className="mt-6 text-3xl font-bold">Reset Password</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Enter your new password below. Use at least 8 characters with uppercase, lowercase, a
          number and a special character.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div className="space-y-4">
            <FormInputController
              name="password"
              form={form}
              label="New password"
              type="password"
              placeholder="New password"
              required
            />
            <FormInputController
              name="confirmPassword"
              form={form}
              label="Confirm new password"
              type="password"
              placeholder="Confirm new password"
              required
            />
          </div>

          <div>
            <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Resetting…
                </>
              ) : (
                "Reset password"
              )}
            </Button>
          </div>
        </form>
      </Form>

      <div className="mt-6 text-center text-sm">
        Remember your password?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex pb-8 lg:h-screen lg:pb-0">
      <div className="hidden w-1/2 bg-gray-100 lg:block">
        <Image
          width={1000}
          height={1000}
          src="/pattern.svg"
          alt="Reset password"
          className="h-full w-full object-cover"
          unoptimized
        />
      </div>
      <div className="bg-primary login-form flex w-full items-center justify-center lg:w-1/2">
        <Suspense
          fallback={
            <div className="text-muted-foreground flex items-center gap-2">
              <Loader2Icon className="h-5 w-5 animate-spin" />
              Loading…
            </div>
          }>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
