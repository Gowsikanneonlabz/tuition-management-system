"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center px-4 py-16 text-center">
      <div className="light-surface max-w-xl rounded-3xl p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Admin error</p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-950">The dashboard shell failed to render.</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">Error: {error.message}</p>
        <p className="mt-2 text-xs text-slate-500">{error.stack}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>Retry</Button>
        </div>
      </div>
    </div>
  );
}