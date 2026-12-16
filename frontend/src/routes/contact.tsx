import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone, PhoneCall } from "lucide-react";

import { DemoForm, IconTile, PageHero, type Field } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { contact } from "@/lib/data";
import { useScrollReveal } from "@/lib/reveal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => seo("تواصل معنا", "بيانات التواصل مع جمعية أبناء الشورانية للتنمية: العنوان، الهاتف، واتساب والبريد الإلكتروني."),
  component: Contact,
});

const fields: Field[] = [
  { name: "name", label: "الاسم" },
  { name: "phone", label: "رقم الهاتف", type: "tel" },
  { name: "topic", label: "موضوع الرسالة", type: "select", options: ["استفسار عام", "التبرعات", "العضوية", "المساعدات", "شكوى أو اقتراح"], full: true },
  { name: "message", label: "رسالتك", type: "textarea", full: true },
];

const info = [
  { icon: MapPin, l: "العنوان", v: contact.address },
  { icon: Phone, l: "الهاتف", v: contact.phone, ltr: true },
  { icon: MessageCircle, l: "واتساب", v: contact.whatsapp, ltr: true },
  { icon: Mail, l: "البريد الإلكتروني", v: contact.email, ltr: true },
  { icon: Clock, l: "مواعيد العمل", v: contact.hours },
];

// بادج الأيقونة: نفس شكل الرئيسية
const badge =
  "size-14 rounded-2xl bg-linear-to-br from-primary to-[rgb(14_77_49)] text-primary-foreground shadow-[0_10px_20px_rgb(22_120_78/0.3),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105";

function Contact() {
  useScrollReveal();
  return (
    <SiteLayout>
      <PageHero icon={PhoneCall} title="تواصل معنا" desc="يسعدنا استقبال استفساراتكم ومقترحاتكم." />
      <section className="wrap grid gap-8 py-12 lg:grid-cols-[1fr_1.4fr]">
        <ul className="grid h-fit gap-4">
          {info.map((i) => (
            <li
              key={i.l}
              className="group flex items-center gap-4 rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_18px_40px_rgb(22_120_78/0.18)]"
            >
              <IconTile icon={i.icon} className={badge} />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{i.l}</p>
                <p className="font-bold" {...(i.ltr ? { dir: "ltr" as const } : {})}>
                  {i.v}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
          <h2 className="mb-6 text-2xl font-extrabold">أرسل لنا رسالة</h2>
          <DemoForm fields={fields} submitLabel="إرسال الرسالة" successMessage="تم استلام رسالتك" />
        </div>
      </section>
    </SiteLayout>
  );
}