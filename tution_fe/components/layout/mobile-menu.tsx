"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { primaryNavigation, quickAuthLinks } from "@/lib/constants";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/20 backdrop-blur-sm lg:hidden"
        >
          <motion.div
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="ml-auto flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white p-6"
          >
            <div className="mb-8 flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Menu</span>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {primaryNavigation.map((item) => (
                <Link key={item.href} href={item.href} onClick={onClose} className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 grid gap-3">
              {quickAuthLinks.map((link) => (
                <Button key={link.href} variant={link.label === "Login" ? "outline" : "secondary"} asChild>
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}