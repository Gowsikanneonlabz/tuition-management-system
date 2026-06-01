"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Layers3,
  Medal,
  Sparkles,
  Star,
  Users2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatCard } from "@/components/shared/stat-card";
import {
  chartSeries,
  faqs,
  featuredCourses,
  featureHighlights,
  highlightStats,
  testimonials,
  teacherProfiles,
  upcomingEvents,
} from "@/lib/constants";

const floatingShapes = [
  "left-2 top-8 h-24 w-24",
  "right-10 top-24 h-36 w-36",
  "left-12 bottom-20 h-28 w-28",
];

export function LandingPage() {
  return (
    <main className="bg-transparent">
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="absolute inset-0 premium-grid opacity-20" />
        {floatingShapes.map((shape, index) => (
          <motion.div
            key={shape}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.3, duration: 0.8 }}
            className={`absolute rounded-full bg-gradient-to-br from-blue-500/20 via-cyan-400/15 to-sky-400/10 blur-3xl ${shape}`}
          />
        ))}

        <div className="page-shell relative grid gap-16 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          <div className="space-y-8">
            <Badge variant="secondary" className="w-fit border border-sky-200 bg-sky-50 px-4 py-2 text-xs uppercase tracking-[0.3em] text-blue-700">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              Premium tuition operations platform
            </Badge>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl">
                Empower every learner with a <span className="text-gradient">beautiful academic command center</span>.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                Designed for modern tuition centers, TutionFe brings admissions, course management, attendance, exams, and payments into a premium unified experience.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" icon={<ArrowRight className="h-4 w-4" />} asChild>
                <Link href="/register">Explore the platform</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/admin/dashboard">View dashboard UI</Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {highlightStats.map((stat) => (
                <StatCard key={stat.label} {...stat} icon={<Award className="h-5 w-5" />} />
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <Card className="relative overflow-hidden border-slate-200 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
              <CardContent className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Live command center</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950">Institution performance overview</h2>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { label: "Total revenue", value: "LKR 2.48M", icon: Layers3 },
                    { label: "Attendance", value: "93%", icon: CheckCircle2 },
                    { label: "Parent satisfaction", value: "4.9/5", icon: Star },
                    { label: "Upcoming exams", value: "08", icon: CalendarDays },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <item.icon className="h-5 w-5 text-blue-600" />
                      <p className="mt-6 text-sm text-slate-500">{item.label}</p>
                      <p className="mt-2 text-2xl font-semibold text-slate-950">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-700">Growth analytics</p>
                    <Badge variant="default">+12.8%</Badge>
                  </div>
                  <div className="flex h-44 items-end gap-3">
                    {chartSeries.map((point, index) => (
                      <div key={point.month} className="flex-1 text-center">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${40 + index * 14}px` }}
                          transition={{ duration: 0.9, delay: index * 0.1 }}
                          className="mx-auto w-full max-w-[34px] rounded-t-2xl bg-gradient-to-t from-blue-600 via-cyan-500 to-sky-400"
                        />
                        <p className="mt-3 text-xs text-slate-500">{point.month}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="page-shell py-20">
        <SectionHeading
          eyebrow="Why institutions choose TutionFe"
          title="Built like a premium university platform, scaled for tuition centers."
          description="A polished interface, robust role-aware flows, and operational clarity make the system feel dependable from the first click."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featureHighlights.map((item, index) => (
            <motion.div key={item.title} initial={{ y: 24, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: index * 0.12 }}>
              <Card className="h-full border-slate-200">
                <CardContent className="space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-blue-100 text-blue-700">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-950">{item.title}</h3>
                  <p className="text-sm leading-7 text-slate-600">{item.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-8 py-8 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardContent className="space-y-5">
            <SectionHeading eyebrow="Featured courses" title="Academically aligned programs" description="Structured course experiences with clear outcomes, lesson counts, and faculty ownership." />
            <div className="grid gap-4 sm:grid-cols-2">
              {featuredCourses.map((course) => (
                <div key={course.title} className={`rounded-3xl bg-gradient-to-br ${course.gradient} p-[1px] shadow-lg shadow-slate-200/50`}>
                  <div className="h-full rounded-[22px] bg-white p-5">
                    <Badge variant="secondary" className="mb-4">{course.level}</Badge>
                    <h3 className="text-lg font-semibold text-slate-950">{course.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{course.teacher}</p>
                    <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
                      <span>{course.lessons} lessons</span>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-4">
              <SectionHeading eyebrow="Image carousel" title="Campus life and learning moments" description="A cinematic rotating showcase for classrooms, laboratories, and student activities." />
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  "Main campus",
                  "Revision hall",
                  "STEM lab",
                ].map((slide, index) => (
                  <motion.div
                    key={slide}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className={`min-h-48 rounded-3xl bg-gradient-to-br ${index === 0 ? "from-blue-500 via-cyan-500 to-sky-400" : index === 1 ? "from-slate-900 via-blue-900 to-cyan-900" : "from-sky-500 via-blue-500 to-indigo-500"} p-5`}
                  >
                    <div className="flex h-full min-h-40 flex-col justify-between rounded-2xl border border-white/40 bg-white/75 p-4 backdrop-blur-sm">
                      <Badge variant="secondary" className="w-fit">{slide}</Badge>
                      <p className="text-sm leading-6 text-slate-700">Premium learning environments with bright spaces, disciplined routines, and a strong academic culture.</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-5">
              <SectionHeading eyebrow="Top teachers" title="Faculty with credibility and warmth" />
              <div className="grid gap-4 sm:grid-cols-3">
                {teacherProfiles.map((teacher) => (
                  <div key={teacher.name} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-lg font-bold text-white">
                        {teacher.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-950">{teacher.name}</p>
                        <p className="text-sm text-slate-600">{teacher.subject}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                      <span>{teacher.experience}</span>
                      <span className="flex items-center gap-1 text-amber-600"><Medal className="h-4 w-4" /> {teacher.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="page-shell py-20">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardContent className="space-y-5">
              <SectionHeading eyebrow="Student testimonials" title="Trusted by learners, parents, and teachers" />
              <div className="grid gap-4">
                {testimonials.map((item) => (
                  <div key={item.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
                    <p className="text-sm leading-7 text-slate-600">“{item.quote}”</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-950">{item.name}</p>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{item.role}</p>
                      </div>
                      <Users2 className="h-5 w-5 text-blue-600" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardContent className="space-y-5">
                <SectionHeading eyebrow="Upcoming events" title="Academically focused community calendar" />
                <div className="space-y-4">
                  {upcomingEvents.map((event) => (
                    <div key={event.title} className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <p className="font-medium text-slate-950">{event.title}</p>
                        <p className="text-sm text-slate-600">{event.location}</p>
                      </div>
                      <div className="text-right text-sm text-slate-600">
                        <p>{event.date}</p>
                        <p>{event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <SectionHeading eyebrow="FAQ" title="Quick answers for schools and parents" />
                <div className="space-y-3">
                  {faqs.map((item) => (
                    <details key={item.question} className="group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40">
                      <summary className="cursor-pointer list-none text-sm font-semibold text-slate-950">{item.question}</summary>
                      <p className="mt-3 text-sm leading-7 text-slate-600">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="page-shell py-8">
        <Card className="overflow-hidden border-sky-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50">
          <CardContent className="flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <Badge variant="secondary">Ready for backend integration</Badge>
              <h2 className="text-3xl font-semibold text-slate-950">Launch a polished tuition experience without waiting on infrastructure.</h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600">
                The frontend is structured for Axios APIs, Redux state, auth middleware, and role-based dashboards so backend work can plug in later with minimal refactoring.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button variant="secondary" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/contact">Talk to admissions</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}