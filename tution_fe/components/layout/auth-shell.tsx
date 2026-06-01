"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { brand } from "@/lib/constants";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="page-shell grid min-h-[calc(100vh-5rem)] gap-6 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-10">
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-8 text-white shadow-[0_28px_90px_rgba(15,23,42,0.18)] lg:min-h-[760px] lg:p-10">
        <motion.div
          aria-hidden
          className="absolute -left-16 top-10 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"
          animate={{ y: [0, -16, 0], x: [0, 10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute right-0 top-24 h-72 w-72 rounded-full bg-cyan-400/18 blur-3xl"
          animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 erp-grid opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-cyan-400/5" />

        <div className="relative flex h-full flex-col justify-between gap-10">
          <div className="space-y-6">
            <Badge variant="secondary" className="w-fit border-white/10 bg-white/10 text-white shadow-none">
              {brand.name}
            </Badge>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Premium tuition operations with clarity, control, and speed.
              </h1>
              <p className="max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
                {description}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Secure access", value: "Role aware", icon: ShieldCheck },
                { label: "Live activity", value: "Realtime UI", icon: Sparkles },
                { label: "People managed", value: "Students + staff", icon: Users },
                { label: "Payments", value: "Tracked cleanly", icon: Wallet },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="rounded-[1.5rem] border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-300">{item.label}</p>
                        <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Card className="border-white/10 bg-white/8">
            <CardContent className="space-y-4 p-6 text-white">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-300">Why teams choose it</p>
              <div className="grid gap-3 text-sm leading-7 text-slate-200 sm:grid-cols-2">
                {[
                  "Role-aware dashboards for admins, teachers, and students.",
                  "Modern glassmorphism, gradient accents, and premium spacing.",
                  "Prepared for secure backend APIs, auth middleware, and cookie flows.",
                  "Built to scale from private tutoring centers to multi-campus ERP.",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="w-full max-w-xl rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-[0_28px_90px_rgba(15,23,42,0.12)] sm:p-8 lg:p-10">
          <div className="space-y-4 pb-8">
            <Badge variant="secondary" className="w-fit">{title}</Badge>
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">Enter your workspace</h2>
              <p className="text-sm leading-7 text-slate-600">Sign in to continue into the premium ERP workspace.</p>
            </div>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}