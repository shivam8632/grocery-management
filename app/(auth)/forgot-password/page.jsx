"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FormInputController } from "@/components/form";
import { Form } from "@/components/ui/form";
import { Loader2Icon } from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { forgotPasswordSchema } from "@/lib/validations";
import { UserServices } from "@/services/api";

export default function Page() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onChange",
    defaultValues: {
      email: ""
    }
  });

  // Watch email field to enable/disable submit button
  const email = form.watch("email");
  const emailErrors = form.formState.errors.email;
  const isEmailValid = email?.trim() && !emailErrors;

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await UserServices.ForgotPassword(data);
      showSuccessToast(response, "Success");

      // Temporary mock API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Show success message (will be replaced with API response when integrated)
      showSuccessToast("Password reset instructions sent to your email!", "Success");
      form.reset();
    } catch (error) {
      console.log("errrrr", error?.errors?.email[0]);

      // Extract and show error message from API
      showErrorToast(error?.errors?.email[0], "Error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex pb-8 lg:h-screen lg:pb-0">
      <div className="hidden w-1/2 bg-gray-100 lg:block">
        <Image
          width={500}
          height={500}
          src="/pattern.svg"
          alt="Forgot password page"
          className="h-full w-full object-cover"
          unoptimized
        />
      </div>

      <div className="bg-primary login-form flex w-full items-center justify-center lg:w-1/2">
        <div className="w-full max-w-md space-y-8 px-4">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-bold">Forgot Password</h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Enter your email address and we&apos;ll send you instructions to reset your password.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
              <div className="space-y-4">
                <FormInputController
                  name="email"
                  form={form}
                  label="Email address"
                  type="email"
                  placeholder="Email address"
                  required
                />
              </div>

              <div>
                <Button
                  variant="secondary"
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || !isEmailValid}>
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                      Please wait
                    </>
                  ) : (
                    "Submit"
                  )}
                </Button>
              </div>
            </form>
          </Form>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
