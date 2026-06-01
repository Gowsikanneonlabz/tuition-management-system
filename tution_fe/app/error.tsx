"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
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
    <div className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
      <div className="glass-panel max-w-xl rounded-3xl p-8 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Something went wrong</p>
        <h1 className="mt-4 text-3xl font-semibold">We could not render this screen.</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          The error boundary caught an unexpected issue. You can retry the current route without leaving the app.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </div>
  );
}