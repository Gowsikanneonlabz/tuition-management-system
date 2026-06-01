"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-slate-50 px-6 text-slate-900">
        <div className="light-surface max-w-xl rounded-3xl p-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Global error</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-950">The application shell encountered an issue.</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Please retry. If the issue persists, the frontend can be restored without affecting backend state.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={reset}>Retry app</Button>
          </div>
        </div>
      </body>
    </html>
  );
}