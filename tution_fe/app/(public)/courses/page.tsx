import { BookOpen, ChevronRight, Layers3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { featuredCourses } from "@/lib/constants";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CoursesPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="Courses"
        title="Subject paths designed for consistent progress and exam readiness."
        description="Each course card reflects a real tuition workflow with lesson counts, faculty ownership, and structured levels for students and parents to review."
        actions={<Button asChild><Link href="/register">Enroll interest</Link></Button>}
      />

      <section className="page-shell space-y-6">
        <SectionHeading eyebrow="Featured intake" title="Popular classes this term" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featuredCourses.map((course) => (
            <Card key={course.title}>
              <CardContent className="space-y-4">
                <div className={`rounded-3xl bg-gradient-to-br ${course.gradient} p-4`}>
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <Badge variant="secondary">{course.level}</Badge>
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{course.title}</h2>
                  <p className="text-sm text-slate-600">{course.teacher}</p>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>{course.lessons} lessons</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardContent className="space-y-4">
            <SectionHeading eyebrow="Program structure" title="Built for academic planning" />
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Weekly assessments and progress reviews",
                "Tutor-led revision and exam sprints",
                "Parent visibility on milestones and dues",
                "Role-based dashboards for operational teams",
              ].map((item) => (
                <div key={item} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-blue-600">
                    <Layers3 className="h-5 w-5" />
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <SectionHeading eyebrow="Enrollment workflow" title="Simple public inquiries" />
            <p className="text-sm leading-7 text-slate-600">
              Students can submit a request now and the backend can later assign enrollment numbers, payment validation, and class placement.
            </p>
            <Button asChild className="w-full"><Link href="/contact">Ask about availability</Link></Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}