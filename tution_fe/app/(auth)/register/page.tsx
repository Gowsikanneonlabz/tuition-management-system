import Link from "next/link";
import { RegisterForm } from "@/components/forms/register-form";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <RegisterForm />
      <p className="text-sm text-slate-600">
        Already have an account? <Link href="/login" className="text-blue-700 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}