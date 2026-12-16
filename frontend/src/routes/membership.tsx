import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, BellRing, CalendarClock, IdCard, QrCode, ReceiptText, UserPlus } from "lucide-react";

import { DemoForm, IconTile, Logo, PageHero, SectionHeading, type Field } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/membership")({
  head: () => seo("عضوية الجمعية", "انضم لعضوية جمعية أبناء الشورانية، سدّد اشتراكك إلكترونيًا واحصل على بطاقة عضوية رقمية."),
  component: Membership,
});

const fields: Field[] = [
  { name: "name", label: "الاسم بالكامل" },
  { name: "nid", label: "الرقم القومي" },
  { name: "phone", label: "رقم الهاتف", type: "tel" },
  { name: "email", label: "البريد الإلكتروني", type: "email", required: false },
  { name: "address", label: "العنوان", full: true },
  { name: "plan", label: "نوع الاشتراك", type: "select", options: ["شهري — 50 ج.م", "سنوي — 600 ج.م"] },
  { name: "job", label: "المهنة", required: false },
];

const perks = [
  { icon: IdCard, t: "بطاقة عضوية رقمية", d: "باسمك ورقم عضويتك وحالة اشتراكك، قابلة للتحميل." },
  { icon: ReceiptText, t: "سجل مدفوعات", d: "كل اشتراكاتك السابقة والقادمة في حسابك." },
  { icon: BellRing, t: "تذكير قبل التجديد", d: "إشعار قبل موعد استحقاق الاشتراك." },
  { icon: CalendarClock, t: "تجديد إلكتروني", d: "جدّد اشتراكك من الموقع دون الحضور." },
];

// Decorative QR-like pattern for the sample card (not a scannable code).
const cells = Array.from({ length: 121 }, (_, i) => {
  const x = i % 11;
  const y = Math.floor(i / 11);
  const corner = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
  return corner || (x * 7 + y * 13 + x * y) % 3 === 0;
});

function Membership() {
  return (
    <SiteLayout>
      <PageHero icon={UserPlus} title="عضوية الجمعية" desc="كن شريكًا في العمل الأهلي: اشتراك منتظم، وصوت في الجمعية، وأثر مستمر." />
      <section className="wrap grid items-center gap-12 py-16 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="مزايا العضوية" title="حساب شخصي وبطاقة رقمية لكل عضو" />
          <div className="-mt-4 grid gap-4 sm:grid-cols-2">
            {perks.map((p) => (
              <div key={p.t} className="rounded-3xl border border-border bg-card p-5">
                <IconTile icon={p.icon} className="size-11" />
                <h3 className="mt-4 text-base font-bold">{p.t}</h3>
                <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{p.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary-deep p-7 text-primary-foreground shadow-soft">
            <span aria-hidden className="absolute -end-16 -top-16 size-48 rounded-full bg-sidebar-accent" />
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-background p-1">
                  <Logo className="size-full" />
                </span>
                <p className="font-display text-sm font-extrabold leading-6">
                  جمعية أبناء الشورانية
                  <br />
                  للتنمية
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-primary px-3 py-1 text-xs font-bold text-sidebar-primary-foreground">
                <BadgeCheck className="size-3.5" /> عضوية نشطة
              </span>
            </div>
            <div className="relative mt-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs opacity-70">اسم العضو</p>
                <p className="font-display text-xl font-extrabold">أحمد محمود عبد الرحيم</p>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  <div>
                    <dt className="text-xs opacity-70">رقم العضوية</dt>
                    <dd className="nums font-bold" dir="ltr">M-0001</dd>
                  </div>
                  <div>
                    <dt className="text-xs opacity-70">نوع العضوية</dt>
                    <dd className="font-bold">مؤسس</dd>
                  </div>
                  <div>
                    <dt className="text-xs opacity-70">تاريخ الاشتراك</dt>
                    <dd className="nums font-bold">2009/04/12</dd>
                  </div>
                  <div>
                    <dt className="text-xs opacity-70">ينتهي في</dt>
                    <dd className="nums font-bold">2027/04/12</dd>
                  </div>
                </dl>
              </div>
              <div className="shrink-0 rounded-2xl bg-background p-2" aria-label="رمز تحقق تجريبي">
                <div className="grid size-24 grid-cols-11 gap-px">
                  {cells.map((on, i) => (
                    <span key={i} className={on ? "bg-primary-deep" : "bg-background"} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <QrCode className="size-4" /> نموذج للبطاقة الرقمية — البيانات تجريبية
          </p>
        </div>
      </section>

      <section className="bg-secondary/60 py-16">
        <div className="wrap max-w-4xl">
          <SectionHeading center eyebrow="التسجيل" title="طلب عضوية جديدة" desc="قيم الاشتراكات المعروضة مبدئية لحين اعتمادها من الجمعية." />
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-9">
            <DemoForm fields={fields} submitLabel="إرسال طلب العضوية" successMessage="تم استلام طلب العضوية" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
