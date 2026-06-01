import { Card, CardContent } from "@/components/ui/card";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { galleryShowcase } from "@/lib/constants";

export default function GalleryPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="Gallery"
        title="Campus scenes with a polished visual language."
        description="Use this preview to represent classrooms, labs, events, and student culture with premium atmospheric cards instead of generic placeholders."
      />

      <section className="page-shell space-y-6">
        <SectionHeading eyebrow="Moments" title="A visual language for the institution" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {galleryShowcase.map((item, index) => (
            <Card key={item.title}>
              <CardContent className="space-y-4">
                <div className={`min-h-40 rounded-3xl bg-gradient-to-br ${index === 0 ? "from-blue-600 to-cyan-500" : index === 1 ? "from-cyan-500 to-sky-500" : index === 2 ? "from-slate-900 via-blue-900 to-cyan-900" : "from-sky-500 to-blue-500"}`} />
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{item.title}</h2>
                  <p className="text-sm text-slate-600">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}