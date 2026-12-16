import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, ClipboardCheck, FilePenLine, HandHeart, LayoutGrid, Search, Truck } from "lucide-react";

import { IconTile, PageHero, SectionHeading } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/data";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services")({
  head: () => seo("الخدمات والبرامج", "خدمات جمعية أبناء الشورانية: مساعدات غذائية ومالية وطبية واجتماعية ومبادرات موسمية وتحفيظ القرآن."),
  component: Services,
});

const steps = [
  { icon: FilePenLine, t: "تسجيل الطلب", d: "إلكترونيًا من الموقع أو من مقر الجمعية." },
  { icon: Search, t: "المراجعة", d: "بحث اجتماعي والتحقق من المستندات." },
  { icon: ClipboardCheck, t: "الموافقة", d: "اعتماد المسؤول المختص وتحديد الأولوية." },
  { icon: Truck, t: "التنفيذ", d: "صرف أو تسليم المساعدة وتوثيق الاستلام." },
  { icon: CheckCircle2, t: "المتابعة", d: "تسجيل كل شيء داخل ملف الأسرة." },
];

// بادج الأيقونة: تدريج أخضر بلون الجمعية، وبيميل ويكبر شوية مع الكارت (نفس الرئيسية)
const badge =
  "size-14 rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105";

function Services() {
  useScrollReveal();
  return (
    <SiteLayout>
      <PageHero icon={LayoutGrid} title="الخدمات والبرامج" desc="نظام موحّد لكل أنواع المساعدات، قابل لإضافة خدمات جديدة في أي وقت." />

      {/* كروت الخدمات: نفس كروت الصفحة الرئيسية */}
      <section className="wrap py-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <article
              key={s.id}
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
              <div className="relative flex items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                  <s.icon className="size-7" />
                </span>
                <h2 className="text-base font-extrabold leading-6 text-foreground">{s.title}</h2>
              </div>
              <p className="relative mt-3 text-sm leading-6 text-muted-foreground">{s.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* كيف نعمل: الخطوات متوصلة بخط أخضر، وكل كارت بيرتفع لما الماوس يقف عليه */}
      <section className="bg-secondary/60 py-12">
        <div className="wrap">
          <SectionHeading center eyebrow="كيف نعمل" title="مسار كل خدمة من الطلب حتى المتابعة" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li
                key={s.t}
                className="group relative rounded-3xl border border-border bg-card p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)] lg:after:absolute lg:after:-end-4 lg:after:top-[3.25rem] lg:after:h-0.5 lg:after:w-4 lg:after:bg-primary/40 lg:last:after:hidden"
              >
                <span className="nums absolute end-5 top-4 text-4xl font-extrabold text-accent transition-colors duration-300 group-hover:text-primary/30">
                  {i + 1}
                </span>
                <IconTile icon={s.icon} className={`mx-auto ${badge}`} />
                <p className="nums mt-4 text-xs font-bold text-olive">الخطوة {i + 1}</p>
                <h3 className="mt-1 text-base font-extrabold">{s.t}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Button asChild className="group h-12 rounded-full px-8 text-base font-bold">
              <Link to="/request-help">
                <HandHeart className="size-5" /> قدّم طلب مساعدة
                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}