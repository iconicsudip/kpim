"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";
import { requestResetSchema, type RequestResetInput } from "@/lib/validation/schemas";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RequestResetInput>({ resolver: zodResolver(requestResetSchema) });

  async function onSubmit(values: RequestResetInput) {
    await authClient.requestPasswordReset({
      email: values.email,
      redirectTo: `${location.origin}/auth/reset-password`,
    });
    // Always show the same confirmation, whether or not the email exists -
    // avoids leaking which emails have accounts.
    setSent(true);
  }

  if (sent) {
    return (
      <AuthCard title="Check your email" description="If an account exists for that email, a reset link is on its way.">
        <Link href="/auth/sign-in" className="text-sm font-medium underline underline-offset-4">
          Back to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset your password" description="Enter your email and we'll send you a reset link.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send reset link"}
        </Button>
        <Link href="/auth/sign-in" className="block text-center text-sm text-muted-foreground underline underline-offset-4">
          Back to login
        </Link>
      </form>
    </AuthCard>
  );
}
