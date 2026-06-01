"use client";

import { createPortal } from "react-dom";
import { useState } from "react";

export function DropdownMenu({
  trigger,
  children,
  align = "right",
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "right";
}) {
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
              <div className={`absolute top-16 ${align === "right" ? "right-4" : "left-4"} w-72 rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-200/60`}>
                {children}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export function DropdownMenuItem({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl px-4 py-3 text-sm text-slate-700 hover:bg-sky-50">{children}</div>;
}
