"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resetPasswordSchema } from "@/lib/validators";
import { resetPassword } from "@/services/auth.service";

type Values = { password: string; confirmPassword: string };

export function ResetPasswordForm({ email, resetToken }: { email: string; resetToken: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    try {
      const result = await resetPassword(email, resetToken, values.password);
      toast.success(result.message);
    } catch {
      toast.error("Unable to reset the password.");
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="relative">
        <Input placeholder="New password" type={showPassword ? "text" : "password"} {...register("password")} />
        <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white">
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
        {errors.password ? <p className="mt-2 text-xs text-rose-300">{errors.password.message}</p> : null}
      </div>
      <div>
        <Input placeholder="Confirm password" type={showPassword ? "text" : "password"} {...register("confirmPassword")} />
        {errors.confirmPassword ? <p className="mt-2 text-xs text-rose-300">{errors.confirmPassword.message}</p> : null}
      </div>
      <Button type="submit" className="w-full" icon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}>
        {loading ? "Updating password" : "Reset password"}
      </Button>
    </form>
  );
}
