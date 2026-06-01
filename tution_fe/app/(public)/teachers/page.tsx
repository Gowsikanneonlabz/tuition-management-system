import { Award, Star, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { teacherProfiles } from "@/lib/constants";

export default function TeachersPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="Teachers"
        title="Faculty profiles that build trust before the first class starts."
        description="Showcase academic credibility, years of experience, and subject specialization with a presentation layer that feels premium and parent-friendly."
      />

      <section className="page-shell">
        <div className="grid gap-6 md:grid-cols-3">
          {teacherProfiles.map((teacher) => (
            <Card key={teacher.name}>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-lg font-bold text-white">
                    {teacher.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="font-semibold text-slate-950">{teacher.name}</h2>
                    <p className="text-sm text-slate-600">{teacher.subject}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{teacher.experience}</Badge>
                  <span className="flex items-center gap-1 text-sm text-amber-600"><Star className="h-4 w-4" /> {teacher.rating}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardContent className="space-y-3">
            <SectionHeading eyebrow="Mentor values" title="Support that extends beyond the classroom" />
            <p className="text-sm leading-7 text-slate-600">
              Tutors can later mark attendance, upload grades, and communicate with administrators through the role-based dashboard.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3">
            <SectionHeading eyebrow="Faculty scope" title="A transparent academic team structure" />
            <div className="grid gap-4 sm:grid-cols-2">
              {["Subject leadership", "Revision support", "Exam feedback", "Student counselling"].map((item) => (
                <div key={item} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  <Users className="mb-3 h-5 w-5 text-blue-600" />
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}