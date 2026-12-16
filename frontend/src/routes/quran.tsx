import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, FileText, GraduationCap, Heart, UserCheck, Users } from "lucide-react";

import { DemoForm, PageHero, SectionHeading, type Field } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/data";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/quran")({
  head: () => seo("تحفيظ القرآن الكريم", "حلقات تحفيظ القرآن الكريم بجمعية أبناء الشورانية: المحفظون والتسجيل."),
  component: Quran,
});

const features = [
  { icon: GraduationCap, v: "2", l: "محفّظين" },
  { icon: Users, v: "بنين وبنات", l: "حلقات للجنسين" },
  { icon: UserCheck, v: "الحضور والحفظ", l: "متابعة منتظمة" },
  { icon: FileText, v: "تقارير", l: "لأولياء الأمور" },
];

const fields: Field[] = [
  { name: "student", label: "اسم الطالب" },
  { name: "age", label: "السن", type: "number" },
  { name: "guardian", label: "اسم ولي الأمر" },
  { name: "phone", label: "هاتف ولي الأمر", type: "tel" },
];

function Quran() {
  useScrollReveal();
  return (
    <SiteLayout>
      <PageHero icon={BookOpen} title="تحفيظ القرآن الكريم" desc="حلقات منتظمة للبنين والبنات مع متابعة الحضور ومستوى الحفظ وتقارير لأولياء الأمور." />

      <section className="wrap grid items-center gap-10 py-12 lg:grid-cols-2">
        <div className="group overflow-hidden rounded-[2rem] rounded-ss-[5rem] shadow-soft">
          <img
            src={images.quran}
            alt="أطفال يحملون شهادات تكريم في نشاط تحفيظ القرآن الكريم"
            width={1536}
            height={1024}
            fetchPriority="high"
            className="aspect-[3/2] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div>
          {/* نفس كروت الصفحة الرئيسية */}
          <dl className="grid grid-cols-2 gap-3">
            {features.map((s) => (
              <div
                key={s.l}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1 origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100"
                />
                <s.icon
                  aria-hidden
                  className="pointer-events-none absolute -bottom-7 -start-7 size-28 -rotate-12 text-primary/[0.06] transition-all duration-500 group-hover:scale-110 group-hover:text-primary/[0.12]"
                />
                <span className="relative grid size-14 place-items-center rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <s.icon className="size-7" />
                </span>
                <dd className="nums relative mt-4 text-2xl font-extrabold leading-snug text-primary">{s.v}</dd>
                <dt className="relative mt-1 text-sm text-muted-foreground">{s.l}</dt>
              </div>
            ))}
          </dl>
          <Button asChild className="group mt-6 h-12 rounded-full px-7 font-bold">
            <Link to="/donate" search={{ campaign: "quran" }}>
              <Heart className="size-4" /> تبرع لدعم الحلقات
              <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="bg-secondary/60 py-12">
        <div className="wrap max-w-4xl">
          <SectionHeading center eyebrow="التسجيل" title="سجّل ابنك أو ابنتك" />
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
            <DemoForm fields={fields} submitLabel="إرسال طلب الالتحاق" successMessage="تم استلام طلب الالتحاق" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}