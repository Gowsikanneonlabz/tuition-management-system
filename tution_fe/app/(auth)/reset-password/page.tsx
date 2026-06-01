import Link from "next/link";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";

export default function ResetPasswordPage({ searchParams }: { searchParams?: { email?: string; token?: string } }) {
  const email = searchParams?.email || "";
  const resetToken = searchParams?.token || "";

  return (
    <div className="space-y-6">
      <ResetPasswordForm email={email} resetToken={resetToken} />
      <p className="text-sm text-slate-400">
        Finished already? <Link href="/login" className="text-white hover:underline">Sign in again</Link>
      </p>
    </div>
  );
}