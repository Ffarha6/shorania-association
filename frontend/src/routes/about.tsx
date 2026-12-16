import { createFileRoute } from "@tanstack/react-router";
import { Eye, Flag, Landmark, Scale, ShieldCheck, Sprout, Target, UserRound, Users } from "lucide-react";

import { IconTile, PageHero, SectionHeading } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import emblem from "@/assets/Unity Hands Association Emblem.png";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("عن الجمعية", "تاريخ جمعية أبناء الشورانية للتنمية ورسالتها وأهدافها ومجلس إدارتها."),
  component: About,
});

const values = [
  { icon: Target, t: "الرسالة", d: "تنظيم العمل الخيري والتنموي في الشورانية ليصل الدعم لمستحقيه بكرامة." },
  { icon: Eye, t: "الرؤية", d: "مجتمع متكافل يعتمد على أبنائه، وتُدار موارده بشفافية كاملة." },
  { icon: Scale, t: "العدالة", d: "معايير واضحة للاستحقاق وتوزيع عادل بين مناطق الخدمة." },
  { icon: ShieldCheck, t: "الخصوصية", d: "بيانات الأسر والحالات الطبية محمية ولا تُنشر للعامة." },
];
const timeline = [
  { y: "التأسيس", t: "إشهار الجمعية", d: "اجتمع المؤسسون من أبناء القرية وأشهروا الجمعية رسميًا." },
  { y: "التوسع", t: "تغطية كل النجوع", d: "امتدت الخدمات لتشمل نجوع الشورانية وقاعدة بيانات للأسر." },
  { y: "البرامج", t: "التحفيظ والقوافل الطبية", d: "انطلاق حلقات التحفيظ المنتظمة والقوافل الطبية الدورية." },
  { y: "اليوم", t: "التحول الرقمي", d: "نقل كل العمليات اليدوية إلى منظومة إلكترونية واحدة." },
];
const board = [
  { n: "رئيس مجلس الإدارة", r: "يُضاف الاسم لاحقًا", icon: Landmark },
  { n: "نائب الرئيس", r: "يُضاف الاسم لاحقًا", icon: UserRound },
  { n: "أمين الصندوق", r: "يُضاف الاسم لاحقًا", icon: Scale },
  { n: "الأمين العام", r: "يُضاف الاسم لاحقًا", icon: Users },
];

// شكل موحد للكروت في الصفحة: بترتفع شوية وبيظهر لها ظل أخضر لما الماوس يقف عليها
const cardHover =
  "group transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]";
// بادج الأيقونة: تدريج أخضر بلون الجمعية، وبيميل ويكبر شوية مع الكارت
const badge =
  "size-14 rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105";

function About() {
  useScrollReveal();
  return (
    <SiteLayout>
      <PageHero icon={Sprout} title="عن الجمعية" desc="جمعية أهلية قائمة بأعضائها ومؤسسيها، تخدم الشورانية ونجوعها منذ سنوات." />

      {/* القصة: الصورة على اليمين زي الصفحة الرئيسية */}
      <section className="wrap grid items-center gap-10 py-12 lg:grid-cols-[1.3fr_1fr]">
        {/* نفس لوحة الشعار اللي في الصفحة الرئيسية */}
        <div className="group relative overflow-hidden lg:-ms-20 rounded-[2rem] rounded-ee-[5rem] bg-primary px-5 pb-8 pt-5 shadow-soft sm:px-10 sm:pb-10 sm:pt-10">
          <span aria-hidden className="pointer-events-none absolute -start-20 -top-20 size-64 rounded-full bg-white/10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-24 -end-16 size-72 rounded-full bg-white/10" />
          <span aria-hidden className="pointer-events-none absolute -bottom-10 start-10 size-28 rounded-full border-2 border-white/20" />
          <div className="relative rounded-3xl bg-white p-3 shadow-[0_24px_50px_rgb(0_0_0/0.28)] transition-transform duration-500 group-hover:-translate-y-1.5 sm:p-4">
            <img
              src={emblem}
              alt="شعار جمعية أبناء الشورانية للتنمية"
              loading="lazy"
              className="w-full rounded-2xl object-contain"
            />
          </div>
          <p className="relative mt-6 text-center text-lg font-extrabold text-white sm:text-xl">معًا من أجل مجتمع أفضل</p>
        </div>
        <div>
          <SectionHeading eyebrow="قصتنا" title="من مبادرة أهلية إلى مؤسسة منظَّمة" />
          <p className="-mt-4 leading-9 text-muted-foreground">
            بدأت الجمعية بمجهودات تطوعية من أبناء القرية لمساعدة الأسر الأشد احتياجًا، ثم تحولت إلى كيان رسمي له أعضاء مؤسسون
            وأعضاء عاملون وقاعدة بيانات للأسر المستحقة. واليوم ننقل كل أعمالنا إلى نظام رقمي يضمن الدقة والشفافية وسرعة الخدمة.
          </p>
        </div>
      </section>

      <section className="bg-secondary/60 py-12">
        <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.t} className={`rounded-3xl border border-border bg-card p-6 ${cardHover}`}>
              <IconTile icon={v.icon} className={badge} />
              <h3 className="mt-4 text-lg font-extrabold">{v.t}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-12">
        <SectionHeading eyebrow="المسيرة" title="محطات في تاريخ الجمعية" />
        <ol className="grid gap-4 md:grid-cols-4">
          {timeline.map((s, i) => (
            <li key={s.t} className={`relative rounded-3xl border border-border bg-card p-6 ${cardHover}`}>
              <span className="nums absolute end-5 top-4 text-4xl font-extrabold text-accent transition-colors duration-300 group-hover:text-primary/30">
                {i + 1}
              </span>
              <IconTile icon={Flag} className={badge} />
              <p className="mt-4 text-xs font-bold text-olive">{s.y}</p>
              <h3 className="mt-1 text-lg font-extrabold">{s.t}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pb-16">
        <SectionHeading eyebrow="الإدارة" title="مجلس الإدارة" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {board.map((b) => (
            <div key={b.n} className={`rounded-3xl border border-border bg-card p-6 text-center ${cardHover}`}>
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-accent text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <b.icon className="size-9" strokeWidth={1.5} />
              </span>
              <h3 className="mt-4 text-base font-extrabold">{b.n}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.r}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}