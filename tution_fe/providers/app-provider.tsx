"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./theme-provider";
import { StoreProvider } from "./store-provider";
import { AuthBootstrap } from "@/components/providers/auth-bootstrap";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <StoreProvider>
        <AuthBootstrap />
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className: "glass-panel !rounded-2xl !text-slate-100",
            style: {
              background: "rgba(15, 23, 42, 0.9)",
              color: "#f8fafc",
              border: "1px solid rgba(148, 163, 184, 0.18)",
            },
          }}
        />
      </StoreProvider>
    </ThemeProvider>
  );
}