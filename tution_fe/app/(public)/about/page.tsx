import { Award, Building2, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { highlightStats } from "@/lib/constants";

const values = [
  { title: "Academic excellence", description: "We design around measurable progress and strong subject foundations.", icon: GraduationCap },
  { title: "Operational clarity", description: "Every role sees what matters, from payments to attendance and class progress.", icon: Building2 },
  { title: "Student support", description: "Mentoring and communication are built into the platform experience.", icon: Users },
  { title: "Trusted workflows", description: "The interface is designed for reliability, transparency, and daily use.", icon: ShieldCheck },
];

export default function AboutPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="About TutionFe"
        title="A premium tuition platform shaped for modern institutions."
        description="TutionFe combines elegant UI, role-based architecture, and future-ready backend hooks so tuition centers can present a polished digital experience from day one."
      />

      <section className="page-shell grid gap-6 lg:grid-cols-2">
        {values.map((value) => (
          <Card key={value.title}>
            <CardContent className="space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
                <value.icon className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-semibold text-slate-950">{value.title}</h2>
              <p className="text-sm leading-7 text-slate-600">{value.description}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="page-shell space-y-6">
        <SectionHeading eyebrow="Institution snapshot" title="A complete learning operations hub" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {highlightStats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="space-y-2">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="text-3xl font-semibold text-slate-950">{stat.value}</p>
                <p className="text-sm text-slate-600">{stat.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}