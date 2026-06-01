"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/lib/validators";
import { login } from "@/services/auth.service";
import { setAuthState } from "@/store/authSlice";
import { setUserState } from "@/store/userSlice";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store";
import { persistAuthSession } from "@/lib/auth";
import { useRouter } from "next/navigation";

type LoginValues = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    try {
      const response = await login({ email: values.email, password: values.password });
      const fullName = response.user.name || response.user.email.split("@")[0] || "User";
      
      dispatch(
        setAuthState({
          token: null,
          refreshToken: null,
          role: response.user.role,
          status: response.user.status,
          isLoading: false,
          error: null,
        }),
      );
      dispatch(setUserState({ ...response.user, name: fullName }));
      persistAuthSession({
        role: response.user.role,
        status: response.user.status,
        remember: Boolean(values.rememberMe),
      });

      if (response.user.role === "student" && response.user.status !== "approved") {
        toast.success("Your account is pending approval.");
        router.replace("/pending-approval");
        return;
      }

      const redirectTarget = `/${response.user.role}/dashboard`;
      router.replace(redirectTarget);
      toast.success(`Welcome back, ${fullName}.`);
    } catch (error) {
      toast.error("Login failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Email address</label>
        <Input placeholder="name@school.com" type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-sm text-rose-600">{errors.email.message}</p> : <p className="text-xs text-slate-500">Use the email linked to your tuition account.</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Password</label>
        <div className="relative">
          <Input placeholder="Enter your password" type={showPassword ? "text" : "password"} autoComplete="current-password" {...register("password")} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-blue-600">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password ? <p className="text-sm text-rose-600">{errors.password.message}</p> : null}
      </div>

      <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("rememberMe")} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          Remember me
        </label>
        <a href="/forgot-password" className="font-medium text-blue-700 hover:text-blue-800">
          Forgot password?
        </a>
      </div>

      <Button type="submit" className="w-full" icon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}>
        {loading ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
