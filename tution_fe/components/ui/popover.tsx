"use client";

import { createPortal } from "react-dom";
import { useState } from "react";

export function Popover({ trigger, children }: { trigger: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  if (typeof document === "undefined") {
    return <>{trigger}</>;
  }

  return (
    <>
      <button type="button" onClick={() => setOpen((value) => !value)}>{trigger}</button>
      {open
        ? createPortal(
            <div className="fixed inset-0 z-50" onClick={() => setOpen(false)}>
              <div className="absolute right-4 top-16 w-80 rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/60">
                {children}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
