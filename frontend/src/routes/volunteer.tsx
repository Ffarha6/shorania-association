import { createFileRoute } from "@tanstack/react-router";
import { Camera, GraduationCap, HandHeart, Package, Stethoscope, Truck } from "lucide-react";

import { DemoForm, IconTile, PageHero, type Field } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { images } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/volunteer")({
  head: () => seo("التطوع", "سجّل كمتطوع في جمعية أبناء الشورانية وشارك في التجهيز والتوزيع والقوافل الطبية والتعليم."),
  component: Volunteer,
});

const areas = [
  { icon: Package, t: "التجهيز والتعبئة" },
  { icon: Truck, t: "التوزيع الميداني" },
  { icon: Stethoscope, t: "القوافل الطبية" },
  { icon: GraduationCap, t: "التدريس والتحفيظ" },
  { icon: Camera, t: "التصوير والمحتوى" },
  { icon: HandHeart, t: "البحث الاجتماعي" },
];

const fields: Field[] = [
  { name: "name", label: "الاسم بالكامل" },
  { name: "phone", label: "رقم الهاتف", type: "tel" },
  { name: "age", label: "السن", type: "number" },
  { name: "area", label: "مجال التطوع", type: "select", options: areas.map((a) => a.t) },
  { name: "skills", label: "المهارات والخبرات", type: "textarea", full: true },
  { name: "time", label: "الأوقات المتاحة", full: true, required: false },
];

function Volunteer() {
  return (
    <SiteLayout>
      <PageHero icon={HandHeart} title="تطوّع معنا" desc="ساعة من وقتك تصنع فرقًا. نسجّل مشاركاتك وساعات تطوعك ونوزّع المهام حسب مهارتك." />
      <section className="wrap grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <img src={images.volunteers} alt="متطوعون يفرزون الملابس والبطاطين" width={1200} height={800} fetchPriority="high" className="aspect-[3/2] w-full rounded-[2rem] object-cover shadow-soft" />
          <h2 className="mt-8 text-2xl font-extrabold">مجالات التطوع</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {areas.map((a) => (
              <li key={a.t} className="rounded-2xl border border-border bg-card p-4 text-center">
                <IconTile icon={a.icon} className="mx-auto size-11" />
                <p className="mt-3 text-sm font-bold">{a.t}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="h-fit rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
          <h2 className="mb-6 text-2xl font-extrabold">استمارة التطوع</h2>
          <DemoForm fields={fields} submitLabel="سجّلني متطوعًا" successMessage="تم تسجيل رغبتك في التطوع" />
        </div>
      </section>
    </SiteLayout>
  );
}
