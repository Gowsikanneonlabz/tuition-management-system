import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { brand, primaryNavigation } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white/90">
      <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-5">
          <p className="text-2xl font-semibold text-slate-950">{brand.name}</p>
          <p className="max-w-xl text-sm leading-7 text-slate-600">
            A premium tuition management experience for modern institutions, built to keep students, parents, teachers, and administrators aligned.
          </p>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Explore</h3>
          <div className="grid gap-3 text-sm text-slate-600">
            {primaryNavigation.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-blue-700">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Contact</h3>
          <div className="space-y-3 text-sm text-slate-600">
            <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-blue-600" /> Colombo, Sri Lanka</p>
            <p className="flex items-center gap-3"><Phone className="h-4 w-4 text-blue-600" /> +94 11 234 5678</p>
            <p className="flex items-center gap-3"><Mail className="h-4 w-4 text-blue-600" /> hello@tutionfe.edu</p>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        © 2026 {brand.name}. Built for tuition operations and student success.
      </div>
    </footer>
  );
}