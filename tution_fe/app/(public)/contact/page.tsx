import { Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { ContactForm } from "@/components/forms/contact-form";

export default function ContactPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="Contact"
        title="Speak with the admissions team or request a program walkthrough."
        description="Use this polished contact experience for inquiries, campus visits, and future backend ticket routing."
      />

      <section className="page-shell grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardContent className="space-y-4">
            <SectionHeading eyebrow="Reach us" title="Direct support channels" />
            <div className="space-y-4 text-sm text-slate-600">
              <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-blue-600" /> Colombo, Sri Lanka</p>
              <p className="flex items-center gap-3"><Phone className="h-4 w-4 text-blue-600" /> +94 11 234 5678</p>
              <p className="flex items-center gap-3"><Mail className="h-4 w-4 text-blue-600" /> hello@tutionfe.edu</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
              We respond to admissions and partnership enquiries during business hours and can later connect this form to ticketing or CRM endpoints.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <SectionHeading eyebrow="Send a message" title="Ask a question or request an onboarding call" className="mb-6" />
            <ContactForm />
          </CardContent>
        </Card>
      </section>
    </main>
  );
}