import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <LoginForm />
      <p className="text-sm text-slate-600">
        New to the platform? <Link href="/register" className="text-blue-700 hover:underline">Create an account</Link>
      </p>
    </div>
  );
}