"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page-shell grid min-h-[60vh] place-items-center py-20 text-center">
      <div className="light-surface max-w-xl rounded-3xl p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-blue-600">Public route error</p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-950">This page could not load.</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">Try reloading this section or navigate back to the homepage.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>Retry</Button>
        </div>
      </div>
    </div>
  );
}