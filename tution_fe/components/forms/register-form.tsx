"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSchema } from "@/lib/validators";
import { registerStudent } from "@/services/auth.service";
import { useRouter } from "next/navigation";

type RegisterValues = {
  name: string;
  email: string;
  phone: string;
  password: string;
  modules: string;
};

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {},
  });

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true);
    try {
      const nameParts = values.name.split(' ');
      const firstName = nameParts[0] || values.name;
      const lastName = nameParts.slice(1).join(' ') || '';
      
      await registerStudent({
        firstName,
        lastName,
        email: values.email,
        phoneNumber: values.phone,
        password: values.password,
        modules: values.modules,
      });
      toast.success("Account request submitted and is now pending approval.");
      router.push(`/pending-approval?email=${encodeURIComponent(values.email)}`);
    } catch (error) {
      toast.error("Registration failed. Please retry.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Full name</label>
        <Input placeholder="Your full name" autoComplete="name" {...register("name")} />
        {errors.name ? <p className="text-sm text-rose-600">{errors.name.message}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Email address</label>
          <Input placeholder="name@school.com" type="email" autoComplete="email" {...register("email")} />
          {errors.email ? <p className="text-sm text-rose-600">{errors.email.message}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Phone number</label>
          <Input placeholder="07X XXX XXXX" type="tel" autoComplete="tel" {...register("phone")} />
          {errors.phone ? <p className="text-sm text-rose-600">{errors.phone.message}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Modules</label>
        <Input placeholder="Science, Maths, English" {...register("modules")} />
        {errors.modules ? <p className="text-sm text-rose-600">{errors.modules.message}</p> : <p className="text-xs text-slate-500">Separate modules with commas.</p>}
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Password</label>
        <div className="relative">
          <Input placeholder="Create a password" type={showPassword ? "text" : "password"} autoComplete="new-password" {...register("password")} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-blue-600">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password ? <p className="text-sm text-rose-600">{errors.password.message}</p> : null}
      </div>
      <Button type="submit" className="w-full" icon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}>
        {loading ? "Creating account" : "Create account"}
      </Button>
    </form>
  );
}
