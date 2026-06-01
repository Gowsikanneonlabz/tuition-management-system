import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <ForgotPasswordForm />
      <p className="text-sm text-slate-400">
        Remembered your password? <Link href="/login" className="text-white hover:underline">Back to login</Link>
      </p>
    </div>
  );
}