"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  defaultTab,
  onChange,
}: {
  tabs: { label: string; value: string }[];
  defaultTab: string;
  onChange?: (value: string) => void;
}) {
  const [active, setActive] = useState(defaultTab);

  return (
    <div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm shadow-slate-200/40">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setActive(tab.value);
              onChange?.(tab.value);
            }}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-medium transition",
              active === tab.value ? "bg-sky-100 text-blue-700" : "text-slate-600 hover:bg-sky-50 hover:text-blue-700",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tabs.find((tab) => tab.value === active)?.label ? null : null}</div>
    </div>
  );
}
