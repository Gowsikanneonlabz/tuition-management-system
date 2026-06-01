import {
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  GraduationCap,
  Headphones,
  Laptop2,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import type { StudentQrProfile } from "@/types/contracts";

export const brand = {
  name: "TutionFe",
  tagline: "Tuition management, polished for modern campuses.",
};

export const primaryNavigation = [
  { label: "About", href: "/about" },
  { label: "Courses", href: "/courses" },
  { label: "Teachers", href: "/teachers" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

export const quickAuthLinks = [
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
];

export const highlightStats = [
  { label: "Students enrolled", value: "12.4K", detail: "Across 4 campuses" },
  { label: "Average pass rate", value: "94%", detail: "Across major subjects" },
  { label: "Expert faculty", value: "180+", detail: "Teaching and mentoring" },
  { label: "Live classes weekly", value: "320", detail: "Online and hybrid" },
];

export const featureHighlights = [
  {
    title: "Structured learning paths",
    description:
      "Curriculum roadmaps, weekly checkpoints, and exam prep built for consistent progress.",
    icon: GraduationCap,
  },
  {
    title: "High-touch student support",
    description:
      "Advisors, parent updates, and attendance follow-ups keep every learner on track.",
    icon: Headphones,
  },
  {
    title: "Academically credible operations",
    description:
      "Attendance, payments, and exam workflows are designed for real institutional scale.",
    icon: ShieldCheck,
  },
];

export const featuredCourses = [
  {
    title: "Advanced Mathematics",
    level: "Grade 10-13",
    lessons: 42,
    teacher: "Dr. Haritha Silva",
    gradient: "from-blue-600/80 to-indigo-700/80",
  },
  {
    title: "English Language Mastery",
    level: "Grade 6-13",
    lessons: 36,
    teacher: "Ms. Anjali Perera",
    gradient: "from-cyan-500/80 to-sky-600/80",
  },
  {
    title: "ICT & Coding Foundations",
    level: "Grade 8-13",
    lessons: 28,
    teacher: "Mr. Nethmi Fernando",
    gradient: "from-slate-900/80 via-blue-900/80 to-cyan-900/80",
  },
  {
    title: "Science Practical Lab",
    level: "Grade 7-12",
    lessons: 31,
    teacher: "Mrs. Kavindi Rodrigo",
    gradient: "from-slate-800/80 to-sky-600/80",
  },
];

export const whyChooseItems = [
  "Outcome-focused teaching frameworks",
  "Premium dashboards for every role",
  "Attendance, payment, and exam workflows in one place",
  "Designed for parents, students, and administrators",
];

export const teacherProfiles = [
  {
    name: "Dr. Haritha Silva",
    subject: "Mathematics Lead",
    experience: "14 years",
    rating: 4.9,
  },
  {
    name: "Ms. Anjali Perera",
    subject: "English & Soft Skills",
    experience: "11 years",
    rating: 4.8,
  },
  {
    name: "Mr. Nethmi Fernando",
    subject: "Computing & AI",
    experience: "9 years",
    rating: 5.0,
  },
];

export const testimonials = [
  {
    name: "Yasiru Mendis",
    role: "Parent",
    quote:
      "The tuition portal feels like a premium institution platform. Attendance, payments, and progress are transparent.",
  },
  {
    name: "Dulani Jayasuriya",
    role: "Student",
    quote:
      "I can see my timetable, exams, and results in one place. It keeps me organized throughout the term.",
  },
  {
    name: "Ms. R. Wimalaratne",
    role: "Teacher",
    quote:
      "Marking attendance and reviewing analytics is straightforward. The interface feels modern and reliable.",
  },
];

export const upcomingEvents = [
  {
    title: "Annual scholarship orientation",
    date: "12 Jun",
    time: "08:30 AM",
    location: "Main auditorium",
  },
  {
    title: "A/L revision bootcamp",
    date: "20 Jun",
    time: "01:00 PM",
    location: "Hybrid session",
  },
  {
    title: "Parent progress review",
    date: "28 Jun",
    time: "04:30 PM",
    location: "Admin boardroom",
  },
];

export const galleryShowcase = [
  { title: "Smart classrooms", label: "Collaborative learning" },
  { title: "Lab sessions", label: "Practical STEM focus" },
  { title: "Club activities", label: "Leadership and teamwork" },
  { title: "Exam support", label: "Targeted revision" },
];

export const faqs = [
  {
    question: "How is the tuition portal structured?",
    answer:
      "The experience is split into public marketing pages, secure auth screens, and dedicated dashboards for admins, students, and teachers.",
  },
  {
    question: "Can the frontend connect to a backend later?",
    answer:
      "Yes. Axios, Redux Toolkit, auth cookies, and role-aware middleware are already prepared for API integration.",
  },
  {
    question: "Does the UI support dark mode?",
    answer:
      "Theme toggling is wired through next-themes and the component system is styled for both light and dark surfaces.",
  },
];

export const dashboardMetrics = [
  { label: "Monthly revenue", value: "LKR 2.48M", delta: "+12.8%", icon: Building2 },
  { label: "Active students", value: "1,284", delta: "+8.4%", icon: Users },
  { label: "Course completion", value: "87%", delta: "+4.1%", icon: BookOpen },
  { label: "Attendance rate", value: "93%", delta: "+1.9%", icon: CalendarDays },
];

export const studentSnapshot = [
  { label: "Courses enrolled", value: "06" },
  { label: "Attendance", value: "92%" },
  { label: "Pending dues", value: "LKR 4,500" },
  { label: "Exam score average", value: "84" },
];

export const teacherSnapshot = [
  { label: "Classes this week", value: "18" },
  { label: "Students assigned", value: "214" },
  { label: "Pending reviews", value: "12" },
  { label: "Avg satisfaction", value: "4.9" },
];

export const roles = [
  { key: "admin", label: "Administrator", description: "Operations, analytics, and management." },
  { key: "student", label: "Student", description: "Courses, progress, exams, and payments." },
  { key: "teacher", label: "Teacher", description: "Classes, attendance, and mark entry." },
] as const;

export const chartSeries = [
  { month: "Jan", revenue: 120, attendance: 88 },
  { month: "Feb", revenue: 148, attendance: 90 },
  { month: "Mar", revenue: 180, attendance: 91 },
  { month: "Apr", revenue: 196, attendance: 92 },
  { month: "May", revenue: 232, attendance: 93 },
  { month: "Jun", revenue: 250, attendance: 94 },
];

export const paymentRows = [
  { invoice: "INV-2048", student: "Sachin Perera", amount: "LKR 15,000", status: "Paid" },
  { invoice: "INV-2049", student: "Nimasha Silva", amount: "LKR 12,500", status: "Pending" },
  { invoice: "INV-2050", student: "Dulani Jayasuriya", amount: "LKR 17,500", status: "Overdue" },
];

export const examRows = [
  { subject: "Mathematics", marks: "88", grade: "A" },
  { subject: "English", marks: "82", grade: "A-" },
  { subject: "ICT", marks: "91", grade: "A+" },
  { subject: "Science", marks: "79", grade: "B+" },
];