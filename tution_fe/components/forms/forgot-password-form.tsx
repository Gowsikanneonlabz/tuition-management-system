"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotPasswordSchema } from "@/lib/validators";
import { forgotPassword } from "@/services/auth.service";

type Values = { email: string };

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    try {
      const result = await forgotPassword(values.email);
      toast.success(result.message);
    } catch {
      toast.error("Unable to request a reset link.");
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Email address</label>
        <Input placeholder="name@school.com" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-sm text-rose-600">{errors.email.message}</p> : <p className="text-xs text-slate-500">We will send a password reset link to this address.</p>}
      </div>
      <Button type="submit" className="w-full" icon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}>
        {loading ? "Sending link" : "Send reset link"}
      </Button>
    </form>
  );
}
